"use client";

import type { ReactNode } from "react";
import { landingFormId, scrollToEnquiry } from "../../lib/landing-actions";

/** A real anchor to the hero form, upgraded to an offset smooth scroll that moves focus into the form. */
export function CtaLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href={`#${landingFormId}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        scrollToEnquiry();
      }}
    >
      {children}
    </a>
  );
}
