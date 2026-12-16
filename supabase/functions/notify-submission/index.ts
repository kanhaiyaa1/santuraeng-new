// Supabase Edge Function: emails each new RFQ / contact form submission via Resend.
// Called by the public.notify_submission() trigger (migration 20261216000000_notify_submission_trigger.sql).
//
// Secrets (supabase secrets set …):
//   RESEND_API_KEY         Resend API key (required)
//   NOTIFY_WEBHOOK_SECRET  shared secret; must match the vault secret 'notify_webhook_secret' (required)
//   NOTIFY_FROM            sender on a Resend-verified domain (default: Santura Website <website@santura-eng.com>)
//   NOTIFY_TO              comma-separated recipients (default: enquiries@santura-eng.com)
//   NOTIFY_CC              comma-separated CC recipients (default: shravandiwan@santura-eng.com; set to "-" for none)
//   RESEND_API_URL         optional override of the Resend endpoint (local testing only)
// Deploy without JWT verification; the shared secret authenticates the trigger:
//   supabase functions deploy notify-submission --no-verify-jwt
import { buildEmail, isSubmissionTable, type SubmissionRecord } from './email.ts';

const DEFAULT_FROM = 'Santura Website <website@santura-eng.com>';
// The shared enquiries inbox owns the thread; Shravan Diwan is copied.
const DEFAULT_TO = 'enquiries@santura-eng.com';
const DEFAULT_CC = 'shravandiwan@santura-eng.com';

/** Comma-separated list from an env var, falling back to a default; "-" means an explicitly empty list. */
function recipients(value: string | undefined, fallback: string): string[] {
  const raw = value?.trim() ? value : fallback;
  if (raw.trim() === '-') return [];
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

/** Constant-time string comparison for the shared secret. */
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method not allowed' });

  const secret = Deno.env.get('NOTIFY_WEBHOOK_SECRET');
  if (!secret) {
    console.error('NOTIFY_WEBHOOK_SECRET is not set');
    return json(500, { error: 'not configured' });
  }
  if (!safeEqual(req.headers.get('x-webhook-secret') ?? '', secret)) return json(401, { error: 'unauthorized' });

  let payload: { type?: unknown; table?: unknown; record?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json(400, { error: 'invalid json' });
  }
  const { type, table, record } = payload;
  if (type !== 'INSERT' || !isSubmissionTable(table) || !record || typeof record !== 'object') {
    return json(400, { error: 'unexpected payload' });
  }

  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (!apiKey) {
    console.error('RESEND_API_KEY is not set');
    return json(500, { error: 'not configured' });
  }

  const rec = record as SubmissionRecord;
  const email = buildEmail(table, rec);
  const to = recipients(Deno.env.get('NOTIFY_TO'), DEFAULT_TO);
  // Anyone already in To is not copied again.
  const cc = recipients(Deno.env.get('NOTIFY_CC'), DEFAULT_CC).filter((a) => !to.some((t) => t.toLowerCase() === a.toLowerCase()));
  if (!to.length) {
    console.error('NOTIFY_TO resolves to no recipients');
    return json(500, { error: 'not configured' });
  }

  const res = await fetch(Deno.env.get('RESEND_API_URL') || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      // A retried trigger call for the same row does not send a second email.
      ...(rec.id ? { 'Idempotency-Key': `${table}-${String(rec.id)}` } : {})
    },
    body: JSON.stringify({
      from: Deno.env.get('NOTIFY_FROM') || DEFAULT_FROM,
      to,
      ...(cc.length ? { cc } : {}),
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.replyTo ? { reply_to: email.replyTo } : {})
    })
  });

  if (!res.ok) {
    console.error(`Resend error ${res.status} for ${table} ${String(rec.id ?? '')}: ${await res.text()}`);
    return json(502, { error: 'email provider error' });
  }
  const sent = await res.json().catch(() => ({}));
  console.log(`notified ${to.join(', ')}${cc.length ? ` (cc ${cc.join(', ')})` : ''} of ${table} ${String(rec.id ?? '')}`);
  return json(200, { ok: true, id: (sent as { id?: string }).id ?? null });
});
