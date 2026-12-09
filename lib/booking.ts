import { openLeadForm } from "../components/lead-form/lead-form";

/**
 * Opens the lead form pop-up (components/lead-form). Every "Book a consultation" style button
 * calls this as its onClick, so the pop-up knows which button was pressed; on a country page the
 * pop-up ticks that country itself.
 */
export function openBooking(event?: { currentTarget?: EventTarget | null }) {
  const opener = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  openLeadForm({ opener });
}
