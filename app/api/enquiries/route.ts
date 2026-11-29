import { outboxSql } from "../../../lib/db";
import { cleanAttribution, crmTargetFromEnv, drainOutbox, submissionIdFrom } from "../../../lib/crm-outbox";
import { enquiryPayload, formAndIntent, mobileOk } from "../../../lib/enquiry-crm";
import { MOBILE_MESSAGE } from "../../../lib/enquiry-reply";

const limits = {
  name: 120,
  email: 200,
  mobile: 40,
  destination: 80,
  course: 120,
  message: 2000,
};

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Saves an enquiry for the counselling team. The enquiry and its CRM outbox row are written in one statement, so an
 * enquiry is never saved without being queued for the CRM. The same submission ID twice (a double click, or the browser
 * retrying after a lost reply) is saved once. The visitor's answer depends only on that save; sending to the CRM is
 * tried afterwards, briefly, and anything not sent is retried by the outbox.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the enquiry as JSON." }, { status: 400 });
  }

  const input = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const name = text(input.name, limits.name);
  const email = text(input.email, limits.email);
  const mobile = text(input.mobile, limits.mobile);
  const destination = text(input.destination, limits.destination);
  const course = text(input.course, limits.course);
  const message = text(input.message, limits.message);

  if (!name) return Response.json({ error: "Add your name.", field: "name" }, { status: 400 });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Add a valid email.", field: "email" }, { status: 400 });
  if (!mobile) return Response.json({ error: "Add a mobile number.", field: "mobile" }, { status: 400 });
  if (!mobileOk(mobile)) return Response.json({ error: MOBILE_MESSAGE, field: "mobile" }, { status: 400 });

  const submissionId = submissionIdFrom(input.submissionId);
  const { formId, intent } = formAndIntent(input.formId);
  const attribution = cleanAttribution(input.attribution);
  if (!attribution.page_url) {
    const referer = request.headers.get("referer");
    if (referer) attribution.page_url = new URL(referer).pathname.slice(0, 500);
  }
  const payload = enquiryPayload({
    submissionId, formId, intent, submittedAt: new Date().toISOString(),
    name, email, mobile, destination, course, message, attribution,
  });

  const db = outboxSql();
  let id: unknown = null;
  try {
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
      [submissionId, name, email, mobile, destination || null, course || null, message || null, formId,
        attribution.page_url ?? null, JSON.stringify(attribution), JSON.stringify(payload)],
    );
    id = rows[0]?.id ?? null;
  } catch {
    return Response.json({ error: "The enquiry could not be saved." }, { status: 500 });
  }

  // Saved. Try the CRM now, briefly; if it answers, also send a few older enquiries that are waiting.
  const target = crmTargetFromEnv("sa", process.env);
  try {
    const now = await drainOutbox(db, target, { submissionId, limit: 1, timeoutMs: 3000 });
    if (now.sent) await drainOutbox(db, target, { limit: 5, timeoutMs: 3000 });
  } catch {
    // The outbox keeps it; the scheduled drain will send it.
  }
  return Response.json({ id, submissionId }, { status: 201 });
}
