# Email notifications for RFQ and contact submissions

Every new row in `rfq_requests` or `contact_submissions` is emailed **to enquiries@santura-eng.com, with shravandiwan@santura-eng.com in CC**, with all submitted fields. Replying to the email answers the sender directly (Reply-To is set to their address).

How it works:

1. A trigger on each table (`supabase/migrations/20261216000000_notify_submission_trigger.sql`) posts the new row to an Edge Function using `pg_net`, after the insert commits.
2. The Edge Function (`supabase/functions/notify-submission/`) checks a shared secret, formats the email and sends it through the Resend API.

Supabase's built-in email only sends authentication emails (sign-up, password reset), so it can't be used for this; Resend is used instead.

A notification problem never blocks or loses a submission: the row is always saved, and failures are logged as warnings.

## One-time setup

### 1. Resend

1. Create a Resend account and add the domain `santura-eng.com`.
2. Add the DNS records Resend shows (SPF, DKIM) at the domain's DNS host, and wait until Resend marks the domain verified. Until then Resend only delivers to the account owner's own address.
3. Create an API key with "Sending access".

### 2. Edge Function

```sh
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase secrets set RESEND_API_KEY=<resend key> NOTIFY_WEBHOOK_SECRET=<long random string>
npx supabase functions deploy notify-submission --no-verify-jwt
```

Optional secrets:

| Secret | Default | Purpose |
|---|---|---|
| `NOTIFY_TO` | `enquiries@santura-eng.com` | Recipients, comma-separated |
| `NOTIFY_CC` | `shravandiwan@santura-eng.com` | CC recipients, comma-separated; `-` for none. Addresses already in To are not copied again. |
| `NOTIFY_FROM` | `Santura Website <website@santura-eng.com>` | Sender; must be on the verified domain |

`--no-verify-jwt` is intended: the trigger authenticates with `NOTIFY_WEBHOOK_SECRET` instead of a user token.

### 3. Database

In the SQL editor, store the function URL and the **same** secret in Vault (never in this repository, which is public):

```sql
select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/notify-submission', 'notify_submission_url');
select vault.create_secret('<same long random string>', 'notify_webhook_secret');
```

Then apply the migration (`npx supabase db push`, or paste the file into the SQL editor). On the existing project, align the migration history first (one time, see `database.md`, "Migration history on the existing project"), or `db push` will stop on the health-check migration.

## Checking it works

Submit the RFQ form on the site, then:

- **Email not received:** Supabase dashboard → Edge Functions → `notify-submission` → Logs. A `401` means the two secrets differ; `Resend error 403` usually means the domain isn't verified yet.
- **Function never called:** `select * from net._http_response order by created desc limit 5;` shows recent trigger requests and their responses. A Postgres warning `vault secrets missing` means step 3 wasn't done.

To change recipients later (no redeploy needed), for example to reverse them:

```sh
npx supabase secrets set NOTIFY_TO=shravandiwan@santura-eng.com NOTIFY_CC=enquiries@santura-eng.com
```
