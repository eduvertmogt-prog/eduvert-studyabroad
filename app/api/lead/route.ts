import { after } from "next/server";
import { crmTargetFromEnv } from "../../../lib/crm-outbox";
import { outboxSql } from "../../../lib/db";
import { receiveLead } from "../../../lib/lead-intake";
import { leadSite } from "../../../lib/lead-site";

/**
 * POST /api/lead: the two-step lead form (components/lead-form). Step 1 saves the name and WhatsApp number; step 2 adds
 * the answers and sends the enquiry to the EduVert CRM. See lib/lead-intake.ts.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Please check the form and try again." }, { status: 400 });
  }
  try {
    const result = await receiveLead(body, leadSite, { sql: outboxSql(), target: crmTargetFromEnv("sa", process.env), later: runAfterResponse });
    return Response.json(result.body, { status: result.status });
  } catch (error) {
    console.error("lead form failed", error instanceof Error ? error.name : "Unknown error");
    return Response.json({ ok: false, error: "We couldn't save your details. Please try again." }, { status: 500 });
  }
}

/** Runs the task once the response has been sent. Without a request scope it starts at once, unawaited. */
function runAfterResponse(task: () => Promise<unknown>) {
  try {
    after(task);
  } catch {
    void task();
  }
}
