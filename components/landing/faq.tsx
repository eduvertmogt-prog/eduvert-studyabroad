"use client";

import { type KeyboardEvent, useId, useState } from "react";
import { landingWhatsappHref } from "../../lib/landing";
import { track } from "../../lib/landing-actions";
import { Arrow, WhatsAppIcon, rise } from "./bits";
import { CtaLink } from "./cta-link";

type Faq = { question: string; answer: string };

/** The questions that decide whether someone enquires come first; the rest wait behind a button. */
const shownFirst = 5;

/**
 * `classic` is the page before the v2 changes (the /studyabroad/b test page): every question shown,
 * and no WhatsApp link beside the button.
 */
export function LandingFaq({ faqs, classic = false }: { faqs: Faq[]; classic?: boolean }) {
  const [open, setOpen] = useState(0);
  const [all, setAll] = useState(classic);
  const hidden = faqs.length - shownFirst;
  const visible = all || hidden <= 0 ? faqs : faqs.slice(0, shownFirst);
  const baseId = useId();

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (!target.matches(".lp-faq-btn")) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".lp-faq-btn"));
    const at = buttons.indexOf(target as HTMLButtonElement);
    let next = -1;
    if (event.key === "ArrowDown") next = (at + 1) % buttons.length;
    else if (event.key === "ArrowUp") next = (at - 1 + buttons.length) % buttons.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = buttons.length - 1;
    if (next < 0) return;
    event.preventDefault();
    buttons[next]?.focus();
  }

  return (
    <section className="lp-sec lp-faq" aria-labelledby="lp-faq-title" data-reveal>
      <div className="lp-wrap lp-faq-grid">
        <div className="lp-faq-side">
          <h2 className="lp-h2 lp-h2-xl lp-rise" id="lp-faq-title" style={rise(1)}>
            Questions, <br className="lp-br" />
            answered <br className="lp-br" />
            <span className="lp-accent">plainly.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            If yours is not here, put it in your enquiry. A counsellor will answer it directly.
          </p>
          <div className="lp-sec-actions lp-faq-actions lp-rise" style={rise(3)}>
            <CtaLink className="lp-btn" from="faq">
              Get Free Counselling <Arrow />
            </CtaLink>
            {classic ? null : (
              <a
                className="lp-textlink lp-textlink-wa"
                href={landingWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-track="lp_whatsapp"
                data-from="faq"
              >
                <WhatsAppIcon /> Ask on WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="lp-faq-list" onKeyDown={onKeyDown}>
          {visible.map((faq, faqIndex) => {
            const isOpen = open === faqIndex;
            const buttonId = `${baseId}-q${faqIndex}`;
            const panelId = `${baseId}-a${faqIndex}`;
            return (
              <div key={faq.question} className={`lp-faq-item lp-rise${isOpen ? " is-open" : ""}`} style={rise(faqIndex + 2)}>
                <h3 className="lp-faq-q">
                  <button
                    type="button"
                    id={buttonId}
                    className="lp-faq-btn"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : faqIndex)}
                  >
                    <span>{faq.question}</span>
                    <span className="lp-plus" aria-hidden="true" />
                  </button>
                </h3>
                <div className="lp-collapse" id={panelId} role="region" aria-labelledby={buttonId} data-open={isOpen}>
                  <div className="lp-collapse-in" inert={!isOpen}>
                    <p className="lp-faq-a">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
          {hidden > 0 && !all ? (
            <button
              type="button"
              className="lp-faq-more"
              onClick={(event) => {
                const list = event.currentTarget.parentElement;
                setAll(true);
                track("lp_faq_more", {});
                // Keep keyboard focus in the list: move it to the first question that was hidden.
                requestAnimationFrame(() => list?.querySelectorAll<HTMLButtonElement>(".lp-faq-btn")[shownFirst]?.focus());
              }}
            >
              Show {hidden} more {hidden === 1 ? "question" : "questions"} <span className="lp-plus" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
