import { countries } from "./countries";

/**
 * How a Study Abroad enquiry is described to the CRM. Every form says which form it is; the CRM keeps that, the page
 * and the campaign details with the submission, and files it under the Study Abroad team.
 */
const FORMS: Record<string, string> = {
  "booking-dialog": "counselling",
  "personal-invitation": "counselling",
  "study-abroad-letter": "counselling",
  "landing-form": "landing",
  "contact-form": "contact",
};

export function formAndIntent(raw: unknown): { formId: string; intent: string } {
  const formId = typeof raw === "string" && raw in FORMS ? raw : "website-form";
  return { formId, intent: FORMS[formId] ?? "counselling" };
}

/**
 * The enquiry as saved in crm_outbox and sent to the CRM. `mobile` is already "+91XXXXXXXXXX" (lib/enquiry-contact.ts).
 * A phone-only enquiry (name and/or email left empty) is sent the same way, with `contact.name` as "" and
 * `contact.email` left out; the CRM files it as Incomplete from the missing details.
 */
export function enquiryPayload(input: {
  submissionId: string;
  formId: string;
  intent: string;
  submittedAt: string;
  name: string;
  email: string;
  mobile: string;
  destination: string;
  course: string;
  message: string;
  attribution: Record<string, string>;
}): Record<string, unknown> {
  const country = countries.find((item) => item.name === input.destination);
  const notes = [
    input.course ? `Course of interest: ${input.course}` : "",
    input.destination && !country ? `Destination: ${input.destination}` : "",
    input.message,
  ].filter(Boolean);
  return {
    site: "sa",
    submissionId: input.submissionId,
    formId: input.formId,
    formVersion: "2026-11",
    intent: input.intent,
    submittedAt: input.submittedAt,
    contact: { name: input.name, phone: input.mobile, ...(input.email ? { email: input.email } : {}) },
    program: country ? { kind: "destination", slug: country.path, label: country.name } : null,
    message: notes.length ? notes.join("\n") : null,
    attribution: input.attribution,
  };
}
