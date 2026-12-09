"use client";

import type { ReactNode } from "react";
import { landingFormId, scrollToEnquiry, track } from "../../lib/landing-actions";

/**
 * A real anchor to the hero form, upgraded to an offset smooth scroll that moves focus
 * into the form. `from` names the placement in the click event, so CTAs can be compared.
 */
export function CtaLink({ className, children, from }: { className?: string; children: ReactNode; from?: string }) {
  return (
    <a
      href={`#${landingFormId}`}
      className={className}
      onClick={(event) => {
        track("lp_cta_click", { from: from ?? "unknown" });
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        scrollToEnquiry(event);
      }}
    >
      {children}
    </a>
  );
}
