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

/** "+91..." for a 10-digit Indian mobile (with or without 0 / 91), or an international number written with +. */
export function mobileOk(raw: string): boolean {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return digits.startsWith("91") ? /^91[6-9]\d{9}$/.test(digits) : /^[1-9]\d{6,14}$/.test(digits);
  return /^(0|91)?[6-9]\d{9}$/.test(digits);
}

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
    contact: { name: input.name, phone: input.mobile, email: input.email },
    program: country ? { kind: "destination", slug: country.path, label: country.name } : null,
    message: notes.length ? notes.join("\n") : null,
    attribution: input.attribution,
  };
}
