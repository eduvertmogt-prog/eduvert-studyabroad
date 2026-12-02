import assert from "node:assert/strict";
import { test } from "node:test";
import { MOBILE_MESSAGE, checkContact, normalizeIndianMobile } from "../lib/enquiry-contact.ts";
import { enquiryContactRules, parseEnquiry, receiveEnquiry, type EnquiryRow } from "../lib/enquiry-intake.ts";

const submissionId = "4b2a1c0e-5d6f-4a7b-9c8d-0e1f2a3b4c5d";

test("the phone rule: valid Indian mobiles are normalised to +91XXXXXXXXXX", () => {
  assert.equal(normalizeIndianMobile("9876543210"), "+919876543210");
  assert.equal(normalizeIndianMobile("+91 98765-43210"), "+919876543210");
  assert.equal(normalizeIndianMobile("919876543210"), "+919876543210");
  assert.equal(normalizeIndianMobile("09876543210"), "+919876543210");
  assert.equal(normalizeIndianMobile("(+91) 98765.43210"), "+919876543210");
});

test("the phone rule: anything else is refused, including international numbers this site used to accept", () => {
  for (const raw of ["5876543210", "12345", "+44 20 7946 0958", "98765432101", "+1 415 555 0100", "+971 50 123 4567", ""]) {
    assert.equal(normalizeIndianMobile(raw), null, raw);
  }
  const checked = checkContact({ name: "Asha", email: "asha@example.com", phone: "+44 20 7946 0958" }, enquiryContactRules);
  assert.deepEqual(checked, { ok: false, errors: { phone: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." } });
});

function harness() {
  const calls: string[] = [];
  const rows: EnquiryRow[] = [];
  return {
    calls,
    rows,
    deps: {
      referer: "https://example.invalid/study-in-canada",
      save: async (row: EnquiryRow) => {
        calls.push("save");
        rows.push(row);
        return 42;
      },
      sendLater: (id: string) => {
        calls.push(`sendLater:${id}`);
      },
    },
  };
}

test("a complete enquiry is saved, answered, and only then handed to the background send", async () => {
  const h = harness();
  const reply = await receiveEnquiry(
    { name: "Asha Rao", email: "asha@example.com", mobile: "098765 43210", destination: "Canada", course: "", message: "", submissionId, formId: "booking-dialog" },
    h.deps,
  );
  assert.equal(reply.status, 201);
  assert.deepEqual(reply.body, { id: 42, submissionId, incomplete: false });
  assert.deepEqual(h.calls, ["save", `sendLater:${submissionId}`]);
  assert.equal(h.rows[0].mobile, "+919876543210");
  const contact = h.rows[0].payload.contact as Record<string, unknown>;
  assert.deepEqual(contact, { name: "Asha Rao", phone: "+919876543210", email: "asha@example.com" });
});

test("phone only: accepted, saved like any other enquiry, and sent with name empty and email left out", async () => {
  const h = harness();
  const reply = await receiveEnquiry({ name: "", email: "  ", mobile: "+91 98765-43210", submissionId, formId: "landing-form", attribution: { utm_source: "google" } }, h.deps);
  assert.equal(reply.status, 201);
  assert.deepEqual(reply.body, { id: 42, submissionId, incomplete: true });
  assert.deepEqual(h.calls, ["save", `sendLater:${submissionId}`]);
  const row = h.rows[0];
  assert.equal(row.name, null);
  assert.equal(row.email, null);
  assert.equal(row.mobile, "+919876543210");
  const payload = row.payload as Record<string, any>;
  assert.deepEqual(payload.contact, { name: "", phone: "+919876543210" });
  assert.equal("email" in payload.contact, false);
  // Otherwise identical to a complete enquiry.
  assert.equal(payload.site, "sa");
  assert.equal(payload.submissionId, submissionId);
  assert.equal(payload.formId, "landing-form");
  assert.equal(payload.intent, "landing");
  assert.match(payload.submittedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.deepEqual(payload.attribution, { utm_source: "google", page_url: "/study-in-canada" });
});

test("blocked without a phone: nothing is saved or sent", async () => {
  const h = harness();
  const reply = await receiveEnquiry({ name: "Asha Rao", email: "asha@example.com", mobile: "" }, h.deps);
  assert.equal(reply.status, 400);
  assert.deepEqual(reply.body, { error: MOBILE_MESSAGE, field: "mobile" });
  assert.deepEqual(h.calls, []);
});

test("blocked with a malformed email that was typed, even with a valid phone", async () => {
  const h = harness();
  const reply = await receiveEnquiry({ name: "", email: "asha.example.com", mobile: "9876543210" }, h.deps);
  assert.equal(reply.status, 400);
  assert.deepEqual(reply.body, { error: "Add a valid email.", field: "email" });
  assert.deepEqual(h.calls, []);
});

test("a failed save answers 500 and sends nothing", async () => {
  const h = harness();
  const reply = await receiveEnquiry({ mobile: "9876543210" }, {
    ...h.deps,
    save: async () => {
      throw new Error("db down");
    },
  });
  assert.equal(reply.status, 500);
  assert.deepEqual(h.calls, []);
});

test("an unknown form is still accepted under the generic form ID", () => {
  const checked = parseEnquiry({ mobile: "9876543210", formId: "something-else" });
  assert.equal(checked.ok && checked.row.formId, "website-form");
});
