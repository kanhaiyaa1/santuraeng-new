# Database (Supabase) — schema, RLS and setup

Project: `santuraeng` (ref `muxlspfwnkxoctrsrxck`). Everything the website needs is in `supabase/migrations/`, applied in filename order. A new project built from that folder matches production.

## Migrations

| File | What it does | Status on the live project |
|---|---|---|
| `20260926095131_create_lead_capture_tables.sql` | 3 form tables, RLS, insert-only policies | Applied 2026-09-26 (same version number) |
| `20261002000000_create_health_check_function.sql` | `health_check()` for `/api/health` and the keep-alive workflow | Applied 2026-10-02, but recorded under the timestamp it was applied with, not `20261002000000` (see "Migration history" below) |
| `20261216000000_notify_submission_trigger.sql` | Email notification trigger (see `email-notifications.md`) | **Not applied yet** |

The SQL of the first two files is exactly what was applied to the project (taken from the session that applied it). The policies were checked on the project on 2026-10-02 with `select * from pg_policies`.

## Tables

| Table | Columns | Written by |
|---|---|---|
| `rfq_requests` | `id`, `name`\*, `email`\*, `phone`, `company`, `country`\*, `message`, `created_at` | `components/RfqForm.tsx` |
| `contact_submissions` | `id`, `name`\*, `email`\*, `company`, `country`, `message`\*, `created_at` | `components/ContactForm.tsx` |
| `newsletter_subscribers` | `id`, `email`\* (unique), `locale`\*, `source_page`, `subscribed_at` | `components/NewsletterSignup.tsx` |

\* required (`not null`). `id` and the timestamp have defaults.

## Row level security

RLS is enabled on all three tables. The website uses the public **anon** key, which is in the browser by design, so RLS is what protects the data.

| Role | INSERT | SELECT | UPDATE | DELETE |
|---|---|---|---|---|
| `anon` (website visitors) | ✅ any row (`with check (true)`) | ❌ | ❌ | ❌ |
| `authenticated` (not used by the site) | ❌ | ❌ | ❌ | ❌ |
| `service_role` / dashboard | ✅ | ✅ | ✅ | ✅ (bypasses RLS) |

Policies (one per table, all `for insert to anon with check (true)`):

- `rfq_requests`: "Public can submit RFQ requests"
- `newsletter_subscribers`: "Public can subscribe to newsletter"
- `contact_submissions`: "Public can submit contact form"

Consequences:

- Submissions can only be read in the Supabase dashboard (Table Editor) or with the service-role key, never from the website.
- The forms insert without reading the row back (supabase-js `insert()` without `.select()`), so no SELECT policy is needed.
- A repeated newsletter email fails on the unique constraint with error `23505`, which the form shows as "already subscribed". That works without any read access.

Functions: `health_check()` can be executed by `anon`/`authenticated`. `notify_submission()` (trigger function) cannot be called by them.

## Setting up a new project

```sh
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Or paste the migration files into the SQL editor, in filename order. Then point the site at the project (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel and `.env.local`), and follow `email-notifications.md` for the notification secrets.

## Migration history on the existing project

The health-check migration was applied through the Supabase connector, which recorded it under the time it ran (2026-10-02 ~14:49 UTC), not under this file's `20261002000000`. Before the first `db push` to the existing project, align the history once:

```sh
npx supabase migration list            # note the remote version of create_health_check_function
npx supabase migration repair --status reverted <that remote version>
npx supabase migration repair --status applied 20261002000000
npx supabase db push                   # now applies only 20261216000000_notify_submission_trigger.sql
```

`repair` only edits the history table; it doesn't run or undo any SQL.

## Free tier: keep-alive and monitoring

Supabase pauses Free-plan projects after a week without database activity. `.github/workflows/keep-alive.yml` calls `/api/health` (a real `select 1` through `health_check()`) every day at 06:00 UTC to prevent that.

- **On failure** it opens a GitHub issue "Supabase health check failing: website forms cannot save" (or comments on the open one), and closes it automatically once the check passes again. Watch the repository's issues, or make sure GitHub notifications for this repo reach someone who will act.
- **It cannot revive a project that is already paused or deleted.** That needs a restore in the Supabase dashboard. Paused Free projects can only be restored from the dashboard for a limited time (90 days at the time of writing), after which only the data can be downloaded.
- **Scheduled workflows run from the default branch** (`dev`). Changes to this file take effect only once they are on `dev`.
- **GitHub disables scheduled workflows in a public repository after 60 days without any repository activity.** After launch, if the repo goes quiet, re-enable it from the Actions tab or push a commit. An external uptime monitor on `/api/health` (independent of GitHub) avoids this.

History: the check passed every day until 2026-12-03 and has failed since 2026-12-04 with `"database":"unreachable"`; the project's hostname stopped resolving. Daily pings were succeeding up to that point, so this was not an inactivity pause; check the project's status, billing and organisation in the Supabase dashboard.

**Free vs Pro.** Form volume is not what decides this: each submission is a few hundred bytes, so the Free plan's database limit would hold hundreds of thousands of submissions. Upgrade to Pro (USD 25/month per organisation at the time of writing; check supabase.com/pricing) for reliability instead: Pro projects are never paused and include daily backups. For a site whose forms are its sales leads, that is worth doing at launch rather than waiting for volume.

## Known gaps (not changed)

- **No limits on submitted values.** Anyone with the anon key can insert rows directly through the REST API, bypassing the forms, with fields of any length and any `email` text. Once email notifications are on, each such row also sends an email. A follow-up migration could add `check` constraints (length limits, a basic email pattern) on the three tables.
- **Clients can set `id` and `created_at` / `subscribed_at`** on insert, because the policies don't restrict columns. Harmless for now, but those timestamps can't be fully trusted.
- **Newsletter uniqueness is case-sensitive** in the database. The form lowercases emails, but direct inserts could add `A@x.com` next to `a@x.com`.
