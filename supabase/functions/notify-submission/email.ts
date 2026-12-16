// Builds the notification email for a new form submission. Pure (no Deno APIs) so it can be tested anywhere.

export type SubmissionTable = 'rfq_requests' | 'contact_submissions';
export type SubmissionRecord = Record<string, unknown>;

export type NotificationEmail = { subject: string; html: string; text: string; replyTo?: string };

const TABLE_LABEL: Record<SubmissionTable, string> = {
  rfq_requests: 'Request for quotation',
  contact_submissions: 'Contact form message'
};

// Known columns first, in reading order; any other column is appended so every submitted field is included.
const FIELD_ORDER = ['name', 'company', 'email', 'phone', 'country', 'message', 'created_at', 'id'];
const FIELD_LABEL: Record<string, string> = {
  name: 'Name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone',
  country: 'Country',
  message: 'Message',
  created_at: 'Received',
  id: 'Reference'
};

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

export function isSubmissionTable(t: unknown): t is SubmissionTable {
  return t === 'rfq_requests' || t === 'contact_submissions';
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function labelFor(key: string): string {
  return FIELD_LABEL[key] ?? key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Timestamps shown in India time, the office's working time zone. */
function formatValue(key: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (key === 'created_at' && typeof value === 'string') {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return `${new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(d)} IST`;
    }
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

/** One line for the subject: strips control characters and caps the length. */
function oneLine(s: string, max = 80): string {
  const clean = s.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export function buildEmail(table: SubmissionTable, record: SubmissionRecord): NotificationEmail {
  const keys = [...FIELD_ORDER.filter((k) => k in record), ...Object.keys(record).filter((k) => !FIELD_ORDER.includes(k)).sort()];
  const rows = keys.map((k) => ({ label: labelFor(k), value: formatValue(k, record[k]) }));

  const name = oneLine(String(record.name ?? '').trim() || 'Unknown');
  const extra = [record.company, record.country].filter((v) => typeof v === 'string' && v.trim()).map((v) => oneLine(String(v), 40));
  const subject = `${TABLE_LABEL[table]}: ${name}${extra.length ? ` (${extra.join(', ')})` : ''}`;

  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const replyTo = EMAIL_RE.test(email) ? email : undefined;

  const text = [
    `${TABLE_LABEL[table]} from the santura-eng.com website.`,
    '',
    ...rows.map((r) => `${r.label}: ${r.value}`),
    '',
    replyTo ? 'Reply to this email to answer the sender directly.' : ''
  ].join('\n').trim();

  const tableRows = rows
    .map(
      (r) =>
        `<tr><th align="left" valign="top" style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;font-weight:600;white-space:nowrap">${escapeHtml(r.label)}</th>` +
        `<td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;white-space:pre-wrap">${escapeHtml(r.value)}</td></tr>`
    )
    .join('');

  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#111827">` +
    `<p style="margin:0 0 12px">${escapeHtml(TABLE_LABEL[table])} from the santura-eng.com website.</p>` +
    `<table cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #e5e7eb;max-width:640px">${tableRows}</table>` +
    (replyTo ? `<p style="margin:12px 0 0;color:#6b7280">Reply to this email to answer the sender directly.</p>` : '') +
    `</div>`;

  return { subject, html, text, replyTo };
}
