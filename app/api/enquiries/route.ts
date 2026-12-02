import { after } from "next/server";
import { outboxSql } from "../../../lib/db";
import { crmTargetFromEnv, sendSavedEnquiry } from "../../../lib/crm-outbox";
import { receiveEnquiry } from "../../../lib/enquiry-intake";

/**
 * Saves an enquiry for the counselling team. The enquiry and its CRM outbox row are written in one statement, so an
 * enquiry is never saved without being queued for the CRM. The same submission ID twice (a double click, or the browser
 * retrying after a lost reply) is saved once. The visitor's answer depends only on that save; sending to the CRM starts
 * after the answer has gone, in the background (after(), which uses the Worker's waitUntil), and anything not sent then
 * is retried by the outbox.
 *
 * A valid Indian mobile number is required; the name and email may be left empty (a phone-only enquiry, filed by the
 * CRM as Incomplete). See lib/enquiry-intake.ts.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the enquiry as JSON." }, { status: 400 });
  }

  let db: ReturnType<typeof outboxSql>;
  try {
    db = outboxSql();
  } catch {
    return Response.json({ error: "The enquiry could not be saved." }, { status: 500 });
  }
  const target = crmTargetFromEnv("sa", process.env);
  const result = await receiveEnquiry(body, {
    referer: request.headers.get("referer"),
    save: async (row) => {
      const rows = await db(
        `with saved as (
           insert into enquiries (submission_id, name, email, mobile, destination, course, message, form_id, page_url, attribution)
           values ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
           on conflict (submission_id) do nothing
           returning id
         ),
         queued as (
           insert into crm_outbox (submission_id, payload)
           select $1::uuid, $11::jsonb from saved
           on conflict (submission_id) do nothing
           returning submission_id
         )
         select coalesce((select id from saved), (select id from enquiries where submission_id = $1::uuid)) as id`,
        [row.submissionId, row.name, row.email, row.mobile, row.destination, row.course, row.message, row.formId,
          row.pageUrl, JSON.stringify(row.attribution), JSON.stringify(row.payload)],
      );
      return rows[0]?.id ?? null;
    },
    sendLater: (submissionId) => runAfterResponse(() => sendSavedEnquiry(db, target, submissionId)),
  });
  return Response.json(result.body, { status: result.status });
}

/** Runs the task once the response has been sent. Without a request scope it starts at once, unawaited; the scheduled drain covers anything it misses. */
function runAfterResponse(task: () => Promise<void>) {
  try {
    after(task);
  } catch {
    void task();
  }
}
