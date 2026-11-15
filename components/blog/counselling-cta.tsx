"use client";

import { openBooking } from "@/lib/booking";

export function CounsellingCta() {
  return (
    <section className="journal-cta">
      <div className="shell">
        <p className="eyebrow">Eduvert counselling</p>
        <h2>Your Study Abroad Journey Starts With the Right Guidance.</h2>
        <p>Explore your options, find the right university and take the next step towards your international education.</p>
        <button type="button" className="btn btn-primary" onClick={openBooking}>
          Talk to Our Counsellors
        </button>
      </div>
    </section>
  );
}
