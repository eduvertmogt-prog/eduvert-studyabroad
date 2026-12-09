"use client";

import { useEffect, useRef, useState } from "react";
import { destinations, contact } from "../lib/site";
import { destinationPreset, LeadFormInline } from "./lead-form/site-lead-form";

type PersonalInvitationProps = {
  destination?: string;
  layout?: "destination";
};

/**
 * "Let's talk about what's next": the counselling section on Home and the country pages.
 * Its form is the two-step lead form (components/lead-form). On a country page, or with
 * ?destination=Canada in the address, that country is ticked already.
 */
export function PersonalInvitation({ destination: preset, layout }: PersonalInvitationProps = {}) {
  const rootRef = useRef<HTMLElement>(null);
  const [destination, setDestination] = useState(preset ?? "");

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      node.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => node.classList.toggle("is-in", Boolean(entry?.isIntersecting)),
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (preset && destinations.some((item) => item.name === preset)) {
      setDestination(preset);
      return;
    }
    const value = new URLSearchParams(window.location.search).get("destination") ?? "";
    if (destinations.some((item) => item.name === value)) setDestination(value);
  }, [preset]);

  return (
    <section
      className={`invite section${layout === "destination" ? " is-destination" : ""}`}
      id="consult"
      ref={rootRef}
      aria-labelledby="consult-title"
    >
      <div className="shell invite-grid">
        <div className="invite-copy">
          <div>
            <p className="eyebrow invite-rise" style={{ transitionDelay: "0ms" }}>
              Counselling / Start here
            </p>
            <h2 className="invite-title invite-rise" id="consult-title" style={{ transitionDelay: "70ms" }}>
              Let&apos;s talk about what&apos;s next.
            </h2>
            <p className="invite-lede invite-rise" style={{ transitionDelay: "140ms" }}>
              Have a destination in mind? Still exploring? Tell us a little about yourself, and we&apos;ll take it from there.
            </p>
          </div>
          <div className="invite-direct invite-rise" style={{ transitionDelay: "220ms" }}>
            <div className="invite-rule" aria-hidden="true" />
            <h3>Prefer a direct conversation?</h3>
            <p>Call or send a WhatsApp message. Both reach the same counselling team.</p>
            <div className="invite-actions">
              <a className="btn btn-secondary" href={contact.phoneHref}>
                Call {contact.phoneDisplay}
              </a>
              <a className="btn btn-secondary" href={contact.whatsappHref}>
                WhatsApp <span className="arrow" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="invite-card invite-rise" style={{ transitionDelay: "180ms" }}>
          <LeadFormInline preset={destinationPreset(destination)} />
        </div>
      </div>
    </section>
  );
}
