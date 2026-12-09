import { openLeadForm } from "../components/lead-form/lead-form";

/**
 * Opens the lead form pop-up (components/lead-form). Every "Book a consultation" style button
 * calls this; on a country page the pop-up ticks that country itself.
 */
export function openBooking() {
  openLeadForm();
}
