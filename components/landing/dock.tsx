"use client";

import { useEffect, useRef, useState } from "react";
import { landingWhatsappHref } from "../../lib/landing";
import { landingFormId, pickedEvent, scrollToEnquiry, track } from "../../lib/landing-actions";
import { contact } from "../../lib/site";
import { Arrow, Icon, WhatsAppIcon } from "./bits";
import { CtaLink } from "./cta-link";

/** How long a pick confirmation stays up. */
const pickMs = 7000;

/**
 * On phones, a bar fixed to the bottom of every screen with Call, WhatsApp and Free
 * Counselling, so the main actions stay within thumb reach; it steps aside only while the
 * keyboard is open. On wider screens, the floating WhatsApp button and, below 960px,
 * the sticky counselling CTA. They sit in one fixed row so they can never overlap. Visibility comes from
 * IntersectionObservers rather than scroll listeners:
 * - nothing shows while the hero form is on screen or still ahead;
 * - the CTA steps aside over the final CTA band and the footer;
 * - WhatsApp steps aside over the footer, which carries its own link;
 * - both hide while a text field has focus on a touch device (keyboard open).
 * It also confirms anything added to the enquiry from elsewhere on the page, with a way to
 * finish it, so picking a country or a question never yanks the page to the form.
 */
/** `bar` off is the page before the v2 changes (the /studyabroad/b test page): no phone bar, only the floating buttons. */
export function LandingDock({ bar = true }: { bar?: boolean }) {
  const [pastForm, setPastForm] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [atFoot, setAtFoot] = useState(false);
  const [typing, setTyping] = useState(false);
  const [pick, setPick] = useState("");
  const pickTimer = useRef(0);

  useEffect(() => {
    const form = document.getElementById(landingFormId);
    const end = document.querySelector<HTMLElement>('[data-dock="end"]');
    const foot = document.querySelector<HTMLElement>('[data-dock="foot"]');
    if (!form || !("IntersectionObserver" in window)) return;

    const formObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setPastForm(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        if (entry.isIntersecting) setPick("");
      },
      { threshold: 0 },
    );
    formObserver.observe(form);

    const edgeObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === end) setAtEnd(entry.isIntersecting);
          if (entry.target === foot) setAtFoot(entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
    if (end) edgeObserver.observe(end);
    if (foot) edgeObserver.observe(foot);

    const coarse = window.matchMedia("(pointer: coarse)");
    const isText = (node: EventTarget | null) =>
      node instanceof HTMLElement && node.matches("input:not([type=checkbox]):not([type=radio]), textarea");
    const onFocusIn = (event: FocusEvent) => setTyping(coarse.matches && isText(event.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    const onPicked = (event: Event) => {
      setPick((event as CustomEvent<string>).detail ?? "");
      window.clearTimeout(pickTimer.current);
      pickTimer.current = window.setTimeout(() => setPick(""), pickMs);
    };
    window.addEventListener(pickedEvent, onPicked);

    return () => {
      window.removeEventListener(pickedEvent, onPicked);
      window.clearTimeout(pickTimer.current);
      formObserver.disconnect();
      edgeObserver.disconnect();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const showPick = pick !== "" && !typing;
  const showCta = pastForm && !atEnd && !atFoot && !typing && !showPick;
  const showWhatsApp = pastForm && !atFoot && !typing;

  return (
    <div className="lp-dock" data-cta={showCta} data-wa={showWhatsApp} data-pick={showPick} data-typing={typing}>
      <div className="lp-dock-pick" inert={!showPick}>
        <p role="status" aria-live="polite">
          {showPick ? (
            <>
              <Icon name="check" />
              <span>{pick}</span>
            </>
          ) : null}
        </p>
        <button
          type="button"
          className="lp-dock-pick-go"
          onClick={(event) => {
            track("lp_cta_click", { from: "pick" });
            setPick("");
            scrollToEnquiry(event);
          }}
        >
          Finish enquiry <Arrow />
        </button>
      </div>
      {bar ? (
        <nav className="lp-bar" aria-label="Quick contact" inert={typing}>
          <a className="lp-bar-call" href={contact.phoneHref} data-track="lp_call" data-from="bar">
            <Icon name="phone" /> <span className="lp-bar-label">Call</span>
          </a>
          <a
            className="lp-bar-wa"
            href={landingWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-track="lp_whatsapp"
            data-from="bar"
          >
            <WhatsAppIcon /> <span className="lp-bar-label">WhatsApp</span>
          </a>
          <CtaLink className="lp-bar-cta" from="bar">
            Free Counselling
          </CtaLink>
        </nav>
      ) : null}
      <div className="lp-dock-cta" inert={!showCta}>
        <CtaLink className="lp-btn lp-dock-btn" from="dock">
          Get Free Counselling <Arrow />
        </CtaLink>
      </div>
      <a
        className="lp-dock-wa"
        href={landingWhatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat with Eduvert on WhatsApp, ${contact.phoneDisplay}`}
        inert={!showWhatsApp}
        data-track="lp_whatsapp"
        data-from="dock"
      >
        <WhatsAppIcon />
      </a>
    </div>
  );
}
