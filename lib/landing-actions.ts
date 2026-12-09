/** Browser helpers shared by the /studyabroad landing components. */

import { openLeadForm } from "../components/lead-form/lead-form";

export const landingFormId = "enquire";
export const destinationEvent = "eduvert-landing-destination";
/** Fired by the form whenever its destination changes, so the directory can mark it. */
export const destinationSyncEvent = "eduvert-landing-destination-sync";
/**
 * Fired by the form when something is added to the enquiry while the form is off screen,
 * so the dock can confirm it in place instead of the page jumping to the form.
 */
export const pickedEvent = "eduvert-landing-picked";
export const enquirySentKey = "eduvert-landing-enquiry";

/** Asks the form to take a destination. */
export function chooseDestination(name: string) {
  window.dispatchEvent(new CustomEvent<string>(destinationEvent, { detail: name }));
}

/** The countries ticked in the page's form (slugs), so the pop-up opens with the same ones. */
let landingDestinations: string[] = [];

export function setLandingDestinations(slugs: string[]) {
  landingDestinations = slugs;
}

/**
 * Opens the lead form pop-up, with the countries already ticked in the page's form and what the visitor asked about.
 * (Every lead button on the page calls this; the name is kept from when it scrolled to the form.)
 */
export function scrollToEnquiry(event?: { currentTarget?: EventTarget | null }) {
  const opener = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  openLeadForm({ ...(landingDestinations.length > 0 ? { preset: { destinations: landingDestinations } } : {}), note: landingTopic, opener });
}

/** Fired by the "Ask about this" links, so the form can carry the visitor's question. */
export const topicEvent = "eduvert-landing-topic";

/** What the visitor last asked about (the budget guide's "Plan around ₹X"); the enquiry carries it to the CRM. */
let landingTopic = "";

export function chooseTopic(topic: string) {
  landingTopic = topic;
  window.dispatchEvent(new CustomEvent<string>(topicEvent, { detail: topic }));
}

const countryAliases: Record<string, string> = {
  uk: "United Kingdom",
  gb: "United Kingdom",
  britain: "United Kingdom",
  england: "United Kingdom",
  us: "United States",
  usa: "United States",
  america: "United States",
  nz: "New Zealand",
};

const slug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * The destination an ad link names with `?country=`, such as `canada`, `uk` or
 * `new-zealand`, matched against the given country names. Null when there is none.
 */
export function countryFromUrl(names: string[]) {
  try {
    const raw = new URLSearchParams(window.location.search).get("country");
    if (!raw) return null;
    const key = slug(raw);
    const alias = countryAliases[key.replace(/-/g, "")];
    if (alias && names.includes(alias)) return alias;
    return names.find((name) => slug(name) === key) ?? null;
  } catch {
    return null;
  }
}

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

/**
 * Pushes a conversion event to `window.dataLayer`. Nothing is sent anywhere until a
 * tag manager is installed on the page; without one this only fills a local array.
 */
export function track(event: string, detail: Record<string, unknown> = {}) {
  try {
    const target = window as DataLayerWindow;
    target.dataLayer = target.dataLayer ?? [];
    target.dataLayer.push({ event, ...detail });
  } catch {
    /* tracking must never break the page */
  }
}
