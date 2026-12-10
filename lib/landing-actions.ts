/** Browser helpers shared by the /studyabroad landing components. */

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

/**
 * Brings the form into view. The jump is recorded as a history entry, so the browser's
 * Back button returns the visitor to where they were rather than leaving the page.
 */
export function scrollToEnquiry(focus = true) {
  const target = document.getElementById(landingFormId);
  if (!target) return;
  if (window.location.hash !== `#${landingFormId}`) {
    try {
      window.history.pushState(null, "", `#${landingFormId}`);
    } catch {
      /* history unavailable: the scroll still happens */
    }
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector<HTMLElement>(".lp-head");
  const sticky = header && getComputedStyle(header).position === "sticky";
  const offset = (sticky ? header.offsetHeight : 0) + 16;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  if (focus) {
    target.querySelector<HTMLElement>("[data-enquiry-title]")?.focus({ preventScroll: true });
  }
}

const leadTagKey = "eduvert-landing-lead-tag";

/**
 * Labels the next enquiry with where it came from, such as "checklist", so those leads can
 * be compared. The form itself is unchanged: the tag rides on the `generate_lead` event.
 */
export function tagLead(tag: string) {
  try {
    sessionStorage.setItem(leadTagKey, tag);
  } catch {
    /* storage unavailable: the lead is simply untagged */
  }
}

export function readLeadTag() {
  try {
    return sessionStorage.getItem(leadTagKey) ?? "";
  } catch {
    return "";
  }
}

/**
 * Fired by the "Ask about this" links, so the form can carry the visitor's question. `course`,
 * when given, is one of the form's course options and is selected in the Course field too.
 */
export const topicEvent = "eduvert-landing-topic";

export type TopicPick = { topic: string; course?: string };

export function chooseTopic(topic: string, course?: string) {
  window.dispatchEvent(new CustomEvent<TopicPick>(topicEvent, { detail: { topic, course } }));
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
