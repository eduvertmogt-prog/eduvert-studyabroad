/** The phone wording agreed for Study Abroad; the same sentence is used by the site and by the CRM. */
export const MOBILE_MESSAGE = "Enter a 10-digit Indian mobile number, or an international number starting with + and the country code.";

/**
 * Why the enquiry route refused a submission, when the visitor can fix it (a 400 with a field). Anything else (the site
 * could not save it) returns null and the form shows its call-or-write message. The form is never cleared on an error.
 */
export async function enquiryProblem(response: Response): Promise<{ field: string | null; message: string } | null> {
  if (response.status !== 400) return null;
  const body = (await response.json().catch(() => null)) as { error?: unknown; field?: unknown } | null;
  const message = typeof body?.error === "string" ? body.error : "";
  return message ? { field: typeof body?.field === "string" ? body.field : null, message } : null;
}
