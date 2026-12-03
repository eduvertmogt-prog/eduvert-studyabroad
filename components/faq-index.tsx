"use client";

import { useEffect, useRef, useState } from "react";
import { faqs as siteFaqs } from "../lib/site";
import { ve, veList, veListAttrs, veText } from "../ve/core/attrs";
import type { ListRule, PageDoc } from "../ve/core/schema";

type Faq = {
  question: string;
  answer: string;
};

type FaqIndexProps = {
  items?: Faq[];
  id?: string;
  eyebrow?: string;
  title?: string;
  support?: string;
  embedded?: boolean;
  /**
   * Makes the questions an editable list (visual editor): `prefix` names the heading elements ("home.faq.title"),
   * `list` the list ("home.faqs"), and `rule` its limits. Without it the component renders exactly as coded.
   */
  editable?: { doc: PageDoc | null; prefix: string; list: string; rule: ListRule };
};

const pad = (n: number) => String(n).padStart(2, "0");

export function FaqIndex({
  items = siteFaqs,
  id = "questions",
  eyebrow = "Questions / 01—05",
  title = "Before you book.",
  support = "Good questions deserve clear answers.",
  embedded = false,
  editable,
}: FaqIndexProps) {
  const doc = editable?.doc ?? null;
  const rows = editable
    ? veList(doc, editable.list, items, editable.rule, () => ({ question: "A new question?", answer: "The answer, in two or three short sentences." })).map((entry) => ({
        key: entry.key,
        attrs: entry.attrs,
        question: veText(doc, `${editable.list}.${entry.key}.question`, entry.item.question),
        answer: veText(doc, `${editable.list}.${entry.key}.answer`, entry.item.answer),
      }))
    : items.map((item) => ({ key: item.question, attrs: {} as Record<string, string>, ...item }));
  // The coded label counts the questions ("Questions / 01—05"); it follows the list when staff add or remove some.
  const label = editable ? veText(doc, `${editable.prefix}.kicker`, eyebrow.replace(/\d{2}—\d{2}$/, `01—${pad(rows.length)}`)) : eyebrow;
  const vePart = (name: string, kind: "text", text: string, max: number) =>
    editable ? ve(`${editable.prefix}.${name}`, kind, text, { max }) : {};
  const veField = (key: string, name: string, text: string, max: number) =>
    editable ? ve(`${editable.list}.${key}.${name}`, "text", text, { max }) : {};
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      node.classList.add("is-in");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (embedded) {
          if (!entry?.isIntersecting) return;
          node.classList.add("is-in");
          observer.disconnect();
          return;
        }
        node.classList.toggle("is-in", Boolean(entry?.isIntersecting));
      },
      { threshold: 0.22, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [embedded]);

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>(".faq-q")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowDown") next = (index + 1) % buttons.length;
    else if (event.key === "ArrowUp") next = (index - 1 + buttons.length) % buttons.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = buttons.length - 1;
    else return;
    event.preventDefault();
    buttons[next]?.focus();
  }

  return (
    <section className={`faq-index${embedded ? " is-embedded" : " section"}`} id={id} ref={rootRef} aria-labelledby={`${id}-title`}>
      <div className={embedded ? "exam-faq-shell" : "shell faq-shell"}>
        <header className="faq-head">
          <p className="eyebrow faq-rise" style={{ transitionDelay: "0ms" }} {...vePart("kicker", "text", "Small label", 40)}>
            {label}
          </p>
          <h2 className="faq-title faq-rise" id={`${id}-title`} style={{ transitionDelay: "70ms" }} {...vePart("title", "text", "Heading", 60)}>
            {editable ? veText(doc, `${editable.prefix}.title`, title) : title}
          </h2>
          <p className="faq-support faq-rise" style={{ transitionDelay: "140ms" }} {...vePart("support", "text", "Supporting line", 120)}>
            {editable ? veText(doc, `${editable.prefix}.support`, support) : support}
          </p>
        </header>
        <div className="faq-rule" aria-hidden="true" />
        <div className="faq-rows" onKeyDown={onKeyDown} {...(editable ? veListAttrs(editable.list, "Questions", editable.rule, "question") : {})}>
          {rows.map((faq, index) => {
            const on = open === index;
            const panelId = `${id}-panel-${index}`;
            const buttonId = `${id}-q-${index}`;
            return (
              <div
                key={faq.key}
                className={`faq-row faq-rise${on ? " is-open" : ""}`}
                style={{ transitionDelay: `${180 + index * 55}ms` }}
                {...faq.attrs}
                {...(editable ? ve(`${editable.list}.${faq.key}`, "box", `Question ${index + 1}`) : {})}
              >
                <h3 className="faq-heading">
                  <button
                    type="button"
                    className="faq-q"
                    id={buttonId}
                    aria-expanded={on}
                    aria-controls={panelId}
                    onClick={() => setOpen(on ? null : index)}
                  >
                    <span className="faq-no">{String(index + 1).padStart(2, "0")}</span>
                    <span className="faq-q-text" {...veField(faq.key, "question", "Question", editable?.rule.fields?.question?.max ?? 140)}>{faq.question}</span>
                    <span className="faq-mark" aria-hidden="true">
                      <span className="faq-mark-h" />
                      <span className="faq-mark-v" />
                    </span>
                  </button>
                </h3>
                <div className="faq-panel" id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={on ? undefined : true}>
                  <div>
                    <p className="faq-answer" {...veField(faq.key, "answer", "Answer", editable?.rule.fields?.answer?.max ?? 600)}>{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
