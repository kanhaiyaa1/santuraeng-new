-- Lead-capture tables for the website forms, with row level security.
-- Applied to project santuraeng (muxlspfwnkxoctrsrxck) on 2026-09-26 as migration
-- 20260926095131 "create_lead_capture_tables". This file is that SQL, unchanged, so the remote
-- migration history and this folder match. Policies verified on the project on 2026-10-02 (pg_policies).
--
-- Access model: the website (anon key) may only INSERT. Nobody using the anon or authenticated key can
-- read, update or delete rows; submissions are read in the Supabase dashboard (service role bypasses RLS).

create table public.rfq_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  country text not null,
  message text,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  locale text not null,
  subscribed_at timestamptz not null default now(),
  source_page text
);

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  country text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.rfq_requests enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_submissions enable row level security;

create policy "Public can submit RFQ requests"
  on public.rfq_requests
  for insert
  to anon
  with check (true);

create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon
  with check (true);

create policy "Public can submit contact form"
  on public.contact_submissions
  for insert
  to anon
  with check (true);
