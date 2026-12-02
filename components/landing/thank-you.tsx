"use client";

import { useEffect, useState } from "react";
import { enquirySentKey } from "../../lib/landing-actions";
import { landingPath } from "../../lib/landing-route";
import { contact } from "../../lib/site";
import { Arrow, WhatsAppIcon } from "./bits";
import { NextSteps } from "./next-steps";

/** How long after a saved enquiry this page still treats the visit as confirmed. */
const confirmWindowMs = 1000 * 60 * 60 * 6;

/** null when there is no recent saved enquiry; otherwise the number to call for a phone-only one ("" if complete). */
function readConfirmation(): { callNumber: string } | null {
  try {
    const raw = sessionStorage.getItem(enquirySentKey);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { at?: number; callNumber?: unknown };
    if (typeof saved.at !== "number" || Date.now() - saved.at >= confirmWindowMs) return null;
    return { callNumber: typeof saved.callNumber === "string" ? saved.callNumber.slice(0, 20) : "" };
  } catch {
    return null;
  }
}

/**
 * Most visitors arrive here straight from a saved enquiry, so the server renders the
 * confirmation. Opening the URL directly is not proof of an enquiry: without the
 * session marker set by the form, the copy falls back to a neutral version, and
 * `data-enquiry` records which case applies for any future conversion tag.
 */
export function ThankYouView() {
  const [state, setState] = useState<"confirmed" | "unconfirmed" | "pending">("pending");
  const [callNumber, setCallNumber] = useState("");

  useEffect(() => {
    const confirmation = readConfirmation();
    setCallNumber(confirmation?.callNumber ?? "");
    setState(confirmation ? "confirmed" : "unconfirmed");
  }, []);

  const confirmed = state !== "unconfirmed";

  return (
    <section className="lp-ty" aria-labelledby="lp-ty-title" data-enquiry={state}>
      <div className="lp-wrap lp-ty-grid">
        <div className="lp-ty-copy">
          {confirmed ? (
            <span className="lp-ty-check" aria-hidden="true">
              <svg viewBox="0 0 52 52" focusable="false">
                <circle cx="26" cy="26" r="24" />
                <path d="M15 27.5l7 7 15-16" />
              </svg>
            </span>
          ) : null}
          <p className="lp-eyebrow lp-enter" style={{ animationDelay: "120ms" }}>
            <span className="lp-eyebrow-rule" aria-hidden="true" />
            {confirmed ? "Enquiry received" : "Study abroad counselling"}
          </p>
          <h1 className="lp-hero-title lp-ty-title" id="lp-ty-title">
            <span className="lp-line">
              <span style={{ animationDelay: "180ms" }}>Your Next Chapter</span>
            </span>{" "}
            <span className="lp-line">
              <span className="lp-accent" style={{ animationDelay: "270ms" }}>
                Starts Here.
              </span>
            </span>
          </h1>
          {confirmed ? (
            <p className="lp-hero-lede lp-enter" style={{ animationDelay: "380ms" }} role="status">
              {callNumber ? (
                <>
                  Thank you for reaching out to Eduvert. Your enquiry has been received, and our team will call you on{" "}
                  <strong>{callNumber}</strong>.
                </>
              ) : (
                <>
                  Thank you for reaching out to Eduvert. Your enquiry has been received, and our team will get in touch
                  using the contact details you provided.
                </>
              )}
            </p>
          ) : (
            <p className="lp-hero-lede">
              If you have just sent an enquiry, thank you. Our team will get in touch using the contact details you
              provided. If you have not sent one yet, you can <a href={`${landingPath}#enquire`}>start one here</a>.
            </p>
          )}
          <div className="lp-hero-actions lp-enter" style={{ animationDelay: "460ms" }}>
            <a className="lp-btn" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
            <a className="lp-btn lp-btn-ghost" href="/">
              Visit the Eduvert website <Arrow />
            </a>
          </div>
        </div>

        <aside className="lp-ty-next lp-enter" style={{ animationDelay: "540ms" }} aria-labelledby="lp-ty-next-title">
          <p className="lp-mini" id="lp-ty-next-title">
            What happens next
          </p>
          <NextSteps className="lp-steps-stack" firstDone={confirmed} />
          <p className="lp-ty-reach">
            Prefer to talk now? Call <a href={contact.phoneHref}>{contact.phoneDisplay}</a> or write to{" "}
            <a href={contact.emailHref}>{contact.email}</a>.
          </p>
        </aside>
      </div>
    </section>
  );
}
