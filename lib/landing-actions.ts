/** Browser helpers shared by the /studyabroad landing components. */

export const landingFormId = "enquire";
export const destinationEvent = "eduvert-landing-destination";
/** Fired by the form whenever its destination changes, so the directory can mark it. */
export const destinationSyncEvent = "eduvert-landing-destination-sync";
export const enquirySentKey = "eduvert-landing-enquiry";

/** Asks the hero form to take a destination and bring itself into view. */
export function chooseDestination(name: string) {
  window.dispatchEvent(new CustomEvent<string>(destinationEvent, { detail: name }));
}

export function scrollToEnquiry(focus = true) {
  const target = document.getElementById(landingFormId);
  if (!target) return;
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
