"use client";

import { useEffect, useState } from "react";
import { contact, destinations } from "../../lib/site";
import { useIn } from "../../lib/use-in";
import { destinationPreset, LeadFormInline } from "../lead-form/site-lead-form";

/**
 * "Your next move starts with a conversation": the counselling section of the Study Abroad page.
 * Its form is the two-step lead form (components/lead-form). A destination chosen higher up the
 * page, or ?destination=Canada in the address, is ticked already.
 */
export function Letter({ destination: preset }: { destination?: string }) {
  const root = useIn<HTMLElement>({ threshold: 0.02, once: true });
  const [destination, setDestination] = useState(preset ?? "");

  useEffect(() => {
    if (preset && destinations.some((item) => item.name === preset)) {
      setDestination(preset);
      return;
    }
    const value = new URLSearchParams(window.location.search).get("destination") ?? "";
    if (destinations.some((item) => item.name === value)) setDestination(value);
  }, [preset]);

  return (
    <section className="letter" id="consult" ref={root} aria-labelledby="letter-title">
      <div className="folio-shell letter-grid">
        <div className="letter-copy folio-rise">
          <p className="letter-kicker">Your next chapter / Eduvert</p>
          <h2 className="letter-heading" id="letter-title">
            Your next move
            <span>starts with a conversation.</span>
          </h2>
          <p className="letter-lede">
            Tell us what you’re planning. We’ll help you explore your options and understand the next steps.
          </p>
          <p className="letter-contact">
            <a href={contact.phoneHref}>{contact.phoneDisplay}</a>
            <a href={contact.whatsappHref}>WhatsApp</a>
            <span>{contact.address}</span>
          </p>
          <p className="letter-note">
            Counselling covers courses, budgets, and destinations. It is not a guarantee of admission, a visa, or
            funding.
          </p>
        </div>

        <div className="letter-panel folio-rise" style={{ transitionDelay: "100ms" }}>
          <LeadFormInline preset={destinationPreset(destination)} />
        </div>
      </div>
    </section>
  );
}
