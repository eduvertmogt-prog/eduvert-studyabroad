import { checkContact, type ContactRules } from "./enquiry-contact";
import { cleanAttribution, submissionIdFrom } from "./crm-outbox";
import { enquiryPayload, formAndIntent } from "./enquiry-crm";

/**
 * What POST /api/enquiries accepts, checked the same way the forms check it. Pure (no database, no network), so the
 * rules can be tested on their own; the route supplies the save and the background send.
 *
 * A valid Indian mobile number is required. The name and email may be left empty: the enquiry is still saved and sent,
 * and the CRM files it as Incomplete. A name or email that was typed must be valid.
 */

/** The Study Abroad site's rules for a name or email the visitor typed. The phone rule is shared. */
export const enquiryContactRules: ContactRules = {
  nameMin: 1,
  nameMessage: "Add your name.",
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  emailMessage: "Add a valid email.",
};

/** The forms call the phone field "mobile". */
export type EnquiryField = "name" | "email" | "mobile";

/** Turns the shared check's errors into this site's field names. */
export function enquiryErrors(errors: Partial<Record<"name" | "email" | "phone", string>>): Partial<Record<EnquiryField, string>> {
  const out: Partial<Record<EnquiryField, string>> = {};
  if (errors.name) out.name = errors.name;
  if (errors.email) out.email = errors.email;
  if (errors.phone) out.mobile = errors.phone;
  return out;
}

const limits = { name: 120, email: 200, mobile: 40, destination: 80, course: 120, message: 2000 };

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export type EnquiryRow = {
  submissionId: string;
  /** null when the visitor left it empty. */
  name: string | null;
  /** null when the visitor left it empty. */
  email: string | null;
  /** "+91XXXXXXXXXX". */
  mobile: string;
  destination: string | null;
  course: string | null;
  message: string | null;
  formId: string;
  pageUrl: string | null;
  attribution: Record<string, string>;
  /** The enquiry as it is sent to the CRM. */
  payload: Record<string, unknown>;
  /** The name or email was left empty. */
  incomplete: boolean;
};

export type EnquiryCheck = { ok: true; row: EnquiryRow } | { ok: false; error: string; field: EnquiryField };

export function parseEnquiry(body: unknown, options: { referer?: string | null; now?: Date } = {}): EnquiryCheck {
  const input = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const contact = checkContact(
    { name: text(input.name, limits.name), email: text(input.email, limits.email), phone: text(input.mobile, limits.mobile) },
    enquiryContactRules,
  );
  if (!contact.ok) {
    const errors = enquiryErrors(contact.errors);
    const field = (["name", "email", "mobile"] as const).find((key) => errors[key]) ?? "mobile";
    return { ok: false, error: errors[field] ?? "Check the form and try again.", field };
  }

  const destination = text(input.destination, limits.destination);
  const course = text(input.course, limits.course);
  const message = text(input.message, limits.message);
  const submissionId = submissionIdFrom(input.submissionId);
  const { formId, intent } = formAndIntent(input.formId);
  const attribution = cleanAttribution(input.attribution);
  if (!attribution.page_url && options.referer) {
    try {
      attribution.page_url = new URL(options.referer).pathname.slice(0, 500);
    } catch {
      // Not a URL: leave the page out.
    }
  }
  const payload = enquiryPayload({
    submissionId, formId, intent, submittedAt: (options.now ?? new Date()).toISOString(),
    name: contact.name, email: contact.email, mobile: contact.phone, destination, course, message, attribution,
  });
  return {
    ok: true,
    row: {
      submissionId,
      name: contact.name || null,
      email: contact.email || null,
      mobile: contact.phone,
      destination: destination || null,
      course: course || null,
      message: message || null,
      formId,
      pageUrl: attribution.page_url ?? null,
      attribution,
      payload,
      incomplete: contact.incomplete,
    },
  };
}

/**
 * Checks the enquiry, saves it (the enquiry and its CRM outbox row, in one statement), answers, and hands the send to
 * `sendLater`, which runs after the answer has gone. The visitor's answer never waits on the CRM.
 */
export async function receiveEnquiry(
  body: unknown,
  deps: {
    referer?: string | null;
    save: (row: EnquiryRow) => Promise<unknown>;
    sendLater: (submissionId: string) => void;
  },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const checked = parseEnquiry(body, { referer: deps.referer });
  if (!checked.ok) return { status: 400, body: { error: checked.error, field: checked.field } };
  let id: unknown;
  try {
    id = await deps.save(checked.row);
  } catch {
    return { status: 500, body: { error: "The enquiry could not be saved." } };
  }
  deps.sendLater(checked.row.submissionId);
  return { status: 201, body: { id: id ?? null, submissionId: checked.row.submissionId, incomplete: checked.row.incomplete } };
}
