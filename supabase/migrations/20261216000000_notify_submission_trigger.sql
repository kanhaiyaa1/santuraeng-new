-- Email notification for new RFQ and contact form submissions.
-- After each insert, POSTs the new row to the notify-submission Edge Function (which sends it via Resend).
--
-- The URL and shared secret live in Supabase Vault, not in this public repository. Create them once
-- (SQL editor), using the same secret value as the function's NOTIFY_WEBHOOK_SECRET:
--   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/notify-submission', 'notify_submission_url');
--   select vault.create_secret('<long random string>', 'notify_webhook_secret');
--
-- pg_net sends the request after the transaction commits and never blocks or fails the insert;
-- delivery results are kept briefly in net._http_response for troubleshooting.

create extension if not exists pg_net with schema extensions;

create or replace function public.notify_submission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fn_url text;
  hook_secret text;
begin
  select decrypted_secret into fn_url from vault.decrypted_secrets where name = 'notify_submission_url';
  select decrypted_secret into hook_secret from vault.decrypted_secrets where name = 'notify_webhook_secret';

  if fn_url is null or hook_secret is null then
    raise warning 'notify_submission: vault secrets missing, no email sent for %.%', tg_table_name, new.id;
    return new;
  end if;

  perform net.http_post(
    url := fn_url,
    body := jsonb_build_object('type', 'INSERT', 'schema', tg_table_schema, 'table', tg_table_name, 'record', to_jsonb(new)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', hook_secret),
    timeout_milliseconds := 5000
  );
  return new;
exception when others then
  -- A notification problem must never lose the submission itself.
  raise warning 'notify_submission failed for %.%: %', tg_table_name, new.id, sqlerrm;
  return new;
end;
$$;

revoke all on function public.notify_submission() from public, anon, authenticated;

drop trigger if exists rfq_requests_notify on public.rfq_requests;
create trigger rfq_requests_notify
  after insert on public.rfq_requests
  for each row execute function public.notify_submission();

drop trigger if exists contact_submissions_notify on public.contact_submissions;
create trigger contact_submissions_notify
  after insert on public.contact_submissions
  for each row execute function public.notify_submission();
