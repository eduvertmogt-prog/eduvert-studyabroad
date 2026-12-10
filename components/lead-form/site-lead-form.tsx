"use client";

import { countries } from "../../lib/countries";
import { enquiryAttribution } from "../../lib/enquiry-context";
import { leadFormContent } from "./content";
import { LeadForm, type Answers, type LeadSaveData, type LeadSaveResult } from "./lead-form";

/*
 * The lead form as the Study Abroad site uses it.
 *
 * Plain words: LeadFormPopUp sits in the root layout, so "Book a consultation" and every other
 * lead button (openBooking(), links to #consult, or anything marked data-lead-form) opens it, on
 * every page.
 * LeadFormInline is the same form built into a page (Home, the country pages, Study Abroad,
 * Contact, the /studyabroad landing page). On a country page, or after a country is picked,
 * that country is ticked already.
 * Each step is saved through POST /api/lead (lib/lead-intake.ts), which sends the enquiry to the EduVert CRM; a
 * finished form is reported once as generate_lead, to Google Analytics (gtag) and to Tag Manager (dataLayer).
 */

const privacyHref = "/privacy-policy";

/** Saves one step of the form, with how the visitor arrived and the button they pressed. */
async function saveLead(data: LeadSaveData): Promise<LeadSaveResult> {
  const response = await fetch("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...data, attribution: enquiryAttribution(data.placement) }),
  });
  const reply = (await response.json().catch(() => null)) as { ok?: boolean; reference?: string; error?: string; field?: string } | null;
  if (response.ok && reply?.ok) {
    if (data.step === 2) reportLead(data);
    return { ok: true, reference: reply.reference };
  }
  const field = reply?.field === "fullName" || reply?.field === "whatsapp" || reply?.field === "answers" ? reply.field : undefined;
  return { ok: false, error: reply?.error || "We couldn't save your details. Please try again.", field };
}

const REPORTED = "eduvert-leads-reported";

/**
 * generate_lead, once per filled-in form and only after it was saved: to Google Analytics 4 through gtag() (GA4 reads
 * only gtag calls) and to Tag Manager through the dataLayer, with where the form was and the first country ticked. The
 * form's ID is remembered for the session, so a retry, a second press or a reload never counts it twice. On the
 * /studyabroad landing page `form` is "studyabroad", as its earlier form reported. Never breaks the form.
 */
function reportLead(data: LeadSaveData) {
  try {
    let seen: string[] = [];
    try {
      seen = JSON.parse(sessionStorage.getItem(REPORTED) ?? "[]") as string[];
    } catch {
      seen = [];
    }
    if (seen.includes(data.attemptId) || reportedNow.has(data.attemptId)) return;
    reportedNow.add(data.attemptId);
    try {
      sessionStorage.setItem(REPORTED, JSON.stringify([...seen, data.attemptId].slice(-20)));
    } catch {
      /* storage off: this page still counts it once */
    }
    const first = (data.answers.destinations ?? []).find((value) => value !== "not-sure");
    const detail = {
      form: /^\/studyabroad(\/|$)/.test(window.location.pathname) ? "studyabroad" : "lead-form",
      placement: data.placement,
      destination: countries.find((country) => country.slug === first)?.name ?? "Not sure yet",
    };
    const target = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    target.gtag?.("event", "generate_lead", detail);
    target.dataLayer = target.dataLayer ?? [];
    target.dataLayer.push({ event: "generate_lead", ...detail });
  } catch {
    /* tracking must never break the form */
  }
}

/** Forms already reported on this page (sessionStorage may be off). */
const reportedNow = new Set<string>();

/** The country slug (the form's answer value) for a country name like "United Kingdom". */
export function countrySlug(name: string | undefined): string | undefined {
  return name ? countries.find((c) => c.name === name)?.slug : undefined;
}

/** The country a page is about, from its address (e.g. /study-in-canada), if any. */
function pageCountry(): Answers | undefined {
  const first = window.location.pathname.split("/")[1] ?? "";
  const slug = countries.find((c) => c.path === first)?.slug;
  return slug ? { destinations: [slug] } : undefined;
}

export function LeadFormPopUp() {
  return <LeadForm content={leadFormContent} privacyHref={privacyHref} save={saveLead} linkHrefs={["#consult"]} presetFromLink={pageCountry} />;
}

export function LeadFormInline({ preset, onAnswers, note }: { preset?: Answers; onAnswers?: (answers: Answers) => void; note?: string }) {
  return <LeadForm mode="inline" content={leadFormContent} privacyHref={privacyHref} save={saveLead} preset={preset} onAnswers={onAnswers} note={note} />;
}

/** The preset for a page or section about one country (by its name), if any. */
export function destinationPreset(name: string | undefined): Answers | undefined {
  const slug = countrySlug(name);
  return slug ? { destinations: [slug] } : undefined;
}
