"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EnquiryForm } from "../enquiry-form";
import {
  destinationEvent,
  destinationSyncEvent,
  enquirySentKey,
  landingFormId,
  scrollToEnquiry,
} from "../../lib/landing-actions";
import { thankYouPath } from "../../lib/landing-route";
import { destinations } from "../../lib/site";

const destinationNames = new Set(destinations.map((destination) => destination.name));

/**
 * The site's existing EnquiryForm, with its destination lifted into state so the
 * country directory can set it, and a redirect once the enquiry is saved.
 */
export function LandingForm() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [destination, setDestination] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    function onChoose(event: Event) {
      const name = (event as CustomEvent<string>).detail;
      if (!destinationNames.has(name)) return;
      setDestination(name);
      setNotice(`${name} is selected as your destination.`);
      scrollToEnquiry(false);
      const select = rootRef.current?.querySelector('select[name="destination"]') as HTMLSelectElement | null | undefined;
      select?.focus({ preventScroll: true });
      const field = select?.closest<HTMLElement>(".field");
      if (field) {
        field.classList.remove("is-picked");
        void field.offsetWidth;
        field.classList.add("is-picked");
      }
    }
    window.addEventListener(destinationEvent, onChoose);
    return () => window.removeEventListener(destinationEvent, onChoose);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent<string>(destinationSyncEvent, { detail: destination }));
  }, [destination]);

  function onSent(id: string | number | null, sent: { callNumber: string }) {
    try {
      // callNumber is set for a phone-only enquiry, so the thank-you page can say which number the team will call.
      sessionStorage.setItem(enquirySentKey, JSON.stringify({ id, at: Date.now(), callNumber: sent.callNumber || undefined }));
    } catch {
      /* storage unavailable: the thank-you page falls back to neutral copy */
    }
    router.push(thankYouPath);
  }

  return (
    <div className="lp-form" ref={rootRef}>
      <div className="lp-form-head">
        <p className="lp-mini">Free counselling</p>
        <h2 className="lp-form-title" id={`${landingFormId}-title`} tabIndex={-1} data-enquiry-title>
          Start the conversation.
        </h2>
        <p className="lp-form-intro">
          Share a few details and an Eduvert counsellor will get in touch to talk through your plans.
        </p>
      </div>
      <EnquiryForm
        formId="landing-form"
        className="lp-form-body"
        submitLabel="Get Free Counselling"
        destination={destination}
        onDestinationChange={setDestination}
        onSent={onSent}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}
