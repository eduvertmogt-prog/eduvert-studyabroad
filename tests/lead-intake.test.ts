import assert from "node:assert/strict";
import { test } from "node:test";
import { leadPayload, parseLead } from "../lib/lead-intake.ts";
import { leadSite } from "../lib/lead-site.ts";

const attemptId = "6f1c2b0e-3d4a-4b5c-8d6e-7f8091a2b3c4";
const stepTwo = {
  step: 2,
  attemptId,
  fullName: "Ravi Kumar",
  whatsapp: "9876543210",
  answers: { filledBy: ["parent"], destinations: ["uk", "canada"], level: ["masters"], intake: ["2027-09"] },
};

test("a Study Abroad lead is filed under the first country ticked (by its page), with the start as the intake", () => {
  const checked = parseLead(stepTwo, leadSite);
  assert.ok(checked.ok);
  const payload = leadPayload(checked.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z");
  assert.deepEqual(payload.program, { kind: "destination", slug: "study-in-united-kingdom", label: "United Kingdom" });
  assert.equal(payload.intake, "September 2027");
  assert.deepEqual([payload.site, payload.formId, payload.intent], ["sa", "lead-form", "counselling"]);
  assert.deepEqual(payload.answers, [
    { question: "Who's filling this in?", answer: "I'm a parent" },
    { question: "Where would you like to study?", answer: "UK, Canada" },
    { question: "What would you like to study?", answer: "Master's" },
    { question: "When do you want to start?", answer: "September 2027" },
  ]);
});

test("every country on the form is one the CRM knows; 'Not sure yet' files no destination and no intake", () => {
  for (const slug of ["uk", "usa", "canada", "australia", "ireland", "france", "nz"]) {
    const checked = parseLead({ ...stepTwo, answers: { ...stepTwo.answers, destinations: [slug] } }, leadSite);
    assert.ok(checked.ok);
    const program = leadPayload(checked.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z").program as { slug: string } | null;
    assert.match(program?.slug ?? "", /^study-in-[a-z-]+$/, slug);
  }
  const unsure = parseLead({ ...stepTwo, answers: { ...stepTwo.answers, destinations: ["not-sure"], intake: ["not-sure"] } }, leadSite);
  assert.ok(unsure.ok);
  const payload = leadPayload(unsure.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z");
  assert.deepEqual([payload.program, payload.intake], [null, null]);
});

test("step 1 on a country page is filed under that country, without reporting it as an answer", () => {
  const one = parseLead({ ...stepTwo, step: 1, answers: { destinations: ["ireland"] } }, leadSite);
  assert.ok(one.ok);
  const payload = leadPayload(one.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z");
  assert.deepEqual(payload.program, { kind: "destination", slug: "study-in-ireland", label: "Ireland" });
  assert.deepEqual([payload.answers, payload.formComplete, payload.intake], [null, false, null]);
});
