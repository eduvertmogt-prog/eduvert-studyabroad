-- Send every Study Abroad enquiry to the EduVert CRM, including the ones already saved here.
--
-- enquiries   gains the browser's submission ID (one per form submission, so a double click or a retry is saved once),
--             the form and page it came from, and its campaign details (UTMs and click IDs).
-- crm_outbox  one row per enquiry still to be accepted by the CRM. Written in the same statement as the enquiry, so an
--             enquiry can never be saved without it. Rows are retried until the CRM accepts them; nothing is deleted.
--
-- Existing enquiries get a stable submission ID derived from their row ID and are queued too, so the counselling team
-- sees every enquiry ever received, not only new ones. Re-running this file changes nothing.

alter table enquiries add column if not exists submission_id uuid;
alter table enquiries add column if not exists form_id text;
alter table enquiries add column if not exists page_url text;
alter table enquiries add column if not exists attribution jsonb not null default '{}'::jsonb;
update enquiries set submission_id = md5('eduvert-sa-enquiry:' || id::text)::uuid where submission_id is null;
alter table enquiries alter column submission_id set not null;
create unique index if not exists enquiries_submission_id_idx on enquiries (submission_id);

create table if not exists crm_outbox (
  submission_id uuid primary key,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'rejected')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  lease_until timestamptz,
  last_status integer,
  last_error text,
  crm_outcome text,
  crm_reference text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists crm_outbox_due_idx on crm_outbox (next_attempt_at) where status = 'pending';

-- Backfill: every enquiry saved before this file, as the CRM payload. Destinations map to the site's country pages.
insert into crm_outbox (submission_id, payload, created_at)
select
  e.submission_id,
  jsonb_strip_nulls(jsonb_build_object(
    'site', 'sa',
    'submissionId', e.submission_id,
    'formId', 'sa-enquiry-before-crm',
    'intent', 'counselling',
    'submittedAt', to_char(e.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'contact', jsonb_build_object('name', e.name, 'phone', e.mobile, 'email', e.email),
    'program', case when d.slug is not null then jsonb_build_object('kind', 'destination', 'slug', d.slug, 'label', e.destination) end,
    'message', nullif(concat_ws(E'\n',
      case when e.course is not null then 'Course of interest: ' || e.course end,
      case when e.destination is not null and d.slug is null then 'Destination: ' || e.destination end,
      e.message), ''),
    'attribution', jsonb_build_object()
  )),
  e.created_at
from enquiries e
left join (values
  ('United Kingdom', 'study-in-united-kingdom'), ('United States', 'study-in-usa'), ('Canada', 'study-in-canada'),
  ('Australia', 'study-in-australia'), ('Ireland', 'study-in-ireland'), ('France', 'study-in-france'),
  ('New Zealand', 'study-in-new-zealand')
) as d (name, slug) on d.name = e.destination
on conflict (submission_id) do nothing;
