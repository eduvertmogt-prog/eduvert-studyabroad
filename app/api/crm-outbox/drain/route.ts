import { crmTargetFromEnv, drainOutbox } from "../../../../lib/crm-outbox";
import { outboxSql } from "../../../../lib/db";

/**
 * Sends enquiries still waiting for the CRM. Called on a schedule (every few minutes) with
 * `Authorization: Bearer <CRM_OUTBOX_DRAIN_TOKEN>`. Safe to call at any time and from several places at once.
 */
export async function POST(request: Request) {
  const token = process.env.CRM_OUTBOX_DRAIN_TOKEN?.trim() ?? "";
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (token.length < 32 || !timingSafeEqualText(given, token)) return Response.json({ error: "Not allowed." }, { status: 401 });
  const db = outboxSql();
  const result = await drainOutbox(db, crmTargetFromEnv("sa", process.env), { limit: 25 });
  const [waiting] = await db(
    `select count(*) filter (where status = 'pending')::int as pending, count(*) filter (where status = 'rejected')::int as rejected from crm_outbox`,
  );
  return Response.json({ ...result, pending: waiting?.pending ?? 0, rejected: waiting?.rejected ?? 0 });
}

function timingSafeEqualText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
