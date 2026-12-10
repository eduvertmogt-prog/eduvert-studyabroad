-- Phone-only enquiries, and resolving enquiries the EduVert CRM refused. Apply before deploying the code that uses it.
--
-- enquiries   name and email may now be empty (null): a visitor who presses Submit with only a valid Indian mobile
--             number is accepted; the CRM files that enquiry as Incomplete. Existing rows are unchanged.
-- crm_outbox  an enquiry the CRM refused (status 'rejected') keeps its record. Once a person has dealt with it,
--             scripts/resolve-rejected.mjs sets resolved_at and resolution_note (the reason, 3+ characters). The
--             queue-status report then no longer counts it as rejected. Nothing is deleted.
--
-- Re-running this file changes nothing.

alter table enquiries alter column name drop not null;
alter table enquiries alter column email drop not null;

alter table crm_outbox add column if not exists resolved_at timestamptz;
alter table crm_outbox add column if not exists resolution_note text;
alter table crm_outbox drop constraint if exists crm_outbox_resolution_check;
alter table crm_outbox add constraint crm_outbox_resolution_check
  check (resolved_at is null or (status = 'rejected' and char_length(btrim(resolution_note)) >= 3));
