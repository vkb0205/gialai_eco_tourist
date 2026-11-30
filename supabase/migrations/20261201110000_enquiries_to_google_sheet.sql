-- Copy each new website enquiry to the agency's Google Sheet (Apps Script web app).
-- The web app URL, including its secret token, lives in Supabase Vault under the
-- name 'enquiries_sheet_webhook_url'. It is set outside migrations so the token
-- never enters git:
--   select vault.create_secret('<url>?token=<token>', 'enquiries_sheet_webhook_url');
-- If the secret is missing, enquiries are still saved; nothing is sent.

create extension if not exists pg_net with schema extensions;

create or replace function public.send_enquiry_to_sheet()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  target text;
begin
  select decrypted_secret into target
  from vault.decrypted_secrets
  where name = 'enquiries_sheet_webhook_url'
  limit 1;

  if target is not null then
    perform net.http_post(
      url := target,
      body := jsonb_build_object('record', to_jsonb(new) - 'internal_notes'),
      headers := '{"Content-Type": "application/json"}'::jsonb,
      timeout_milliseconds := 30000
    );
  end if;

  return new;
exception when others then
  -- Never block an enquiry because the Sheet copy failed.
  raise warning 'send_enquiry_to_sheet failed: %', sqlerrm;
  return new;
end;
$$;

revoke all on function public.send_enquiry_to_sheet() from public, anon, authenticated;

drop trigger if exists service_submissions_to_sheet on public.service_submissions;
create trigger service_submissions_to_sheet
  after insert on public.service_submissions
  for each row execute function public.send_enquiry_to_sheet();
