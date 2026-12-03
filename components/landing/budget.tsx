"use client";

import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type LandingCountry, inrRatesDate } from "../../lib/landing";
import { chooseDestination, chooseTopic, destinationSyncEvent, track } from "../../lib/landing-actions";
import { Arrow, Icon, Picture, SectionLabel, rise } from "./bits";

const MIN = 3;
const MAX = 60;
const START = 25;
const TICKS = [3, 15, 30, 45, 60];

type Fit = "full" | "some" | "above";

const columns: { fit: Fit; title: string; hint: string }[] = [
  { fit: "full", title: "Fits the full range", hint: "Usual yearly tuition is within your budget" },
  { fit: "some", title: "Fits some courses", hint: "Courses at the lower end are within reach" },
  { fit: "above", title: "Above budget", hint: "Usual tuition starts higher" },
];

const tags: Record<Fit, string> = { full: "Fits", some: "Some courses", above: "Above" };

const lakh = (value: number) => `₹${value} L`;
const countries = (count: number) => (count === 1 ? "1 country" : `${count} countries`);

function fitFor(range: [number, number], budget: number): Fit {
  if (range[1] <= budget) return "full";
  if (range[0] <= budget) return "some";
  return "above";
}

/**
 * A budget slider that sorts the seven destinations by their published yearly tuition,
 * converted to rupees. Tuition only; the figures are the same broad ranges the country
 * pages carry, so the section never claims a cost the site does not already state.
 */
export function BudgetFinder({ countries: all }: { countries: LandingCountry[] }) {
  const priced = all.filter((country): country is LandingCountry & { tuitionLakhs: [number, number] } =>
    Array.isArray(country.tuitionLakhs),
  );
  const [budget, setBudget] = useState(START);
  const [selected, setSelected] = useState("");
  const items = useRef(new Map<string, HTMLElement>());
  const before = useRef(new Map<string, DOMRect>());
  const moved = useRef(false);

  useEffect(() => {
    const onSync = (event: Event) => setSelected((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationSyncEvent, onSync);
    return () => window.removeEventListener(destinationSyncEvent, onSync);
  }, []);

  // Slide each country from where it was to where it now sits.
  useLayoutEffect(() => {
    if (before.current.size === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      items.current.forEach((element, name) => {
        const from = before.current.get(name);
        if (!from) return;
        const to = element.getBoundingClientRect();
        const dx = from.left - to.left;
        const dy = from.top - to.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
          duration: 520,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        });
      });
    }
    before.current.clear();
  }, [budget]);

  function onBudget(value: number) {
    before.current = new Map([...items.current].map(([name, element]) => [name, element.getBoundingClientRect()]));
    setBudget(value);
    if (!moved.current) {
      moved.current = true;
      track("lp_budget_use", {});
    }
  }

  const sorted = columns.map((column) => ({
    ...column,
    list: priced
      .filter((country) => fitFor(country.tuitionLakhs, budget) === column.fit)
      .sort((a, b) => a.tuitionLakhs[0] - b.tuitionLakhs[0]),
  }));
  const full = sorted[0].list.length;
  const some = sorted[1].list.length;

  let summary: ReactNode;
  if (full === priced.length) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>all {priced.length} countries</em> fit across their usual tuition range.
      </>
    );
  } else if (full > 0 && some > 0) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>{countries(full)}</em> fit across the usual tuition range, and{" "}
        <em>{some} more</em> have courses within it.
      </>
    );
  } else if (full > 0) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>{countries(full)}</em> fit across the usual tuition range.
      </>
    );
  } else if (some > 0) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>{countries(some)}</em> {some === 1 ? "has" : "have"} courses within your budget.
      </>
    );
  } else {
    summary = <>Below the usual tuition ranges. A counsellor can talk through funding before you rule anything out.</>;
  }

  const pct = ((budget - MIN) / (MAX - MIN)) * 100;

  return (
    <section className="lp-sec lp-budget" id="budget" aria-labelledby="lp-budget-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head lp-budget-head">
          <div>
            <SectionLabel>Budget</SectionLabel>
            <h2 className="lp-h2 lp-rise" id="lp-budget-title" style={rise(1)}>
              How far does your <span className="lp-accent">budget go?</span>
            </h2>
          </div>
          <p className="lp-intro lp-sec-aside lp-rise" style={rise(2)}>
            Move the slider and the seven destinations sort themselves by their usual yearly tuition.
          </p>
        </div>

        <div className="lp-budget-card lp-rise" style={rise(3)}>
          <svg className="lp-budget-arcs" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
            <circle cx="300" cy="300" r="180" />
            <circle cx="300" cy="300" r="250" />
            <ellipse cx="300" cy="300" rx="250" ry="96" />
            <ellipse cx="300" cy="300" rx="96" ry="250" />
          </svg>

          <div className="lp-budget-top">
            <div className="lp-budget-readout">
              <label className="lp-mini" htmlFor="lp-budget-range">
                Yearly tuition budget
              </label>
              <p className="lp-budget-amount" aria-hidden="true">
                {lakh(budget)}
              </p>
            </div>
            <div className="lp-budget-slider" style={{ "--pct": `${pct}%` } as CSSProperties}>
              <input
                id="lp-budget-range"
                className="lp-budget-range"
                type="range"
                min={MIN}
                max={MAX}
                step={1}
                value={budget}
                aria-valuetext={`${budget} lakh rupees a year`}
                onChange={(event) => onBudget(Number(event.target.value))}
              />
              <div className="lp-budget-ticks" aria-hidden="true">
                {TICKS.map((tick) => (
                  <span key={tick} style={{ left: `${((tick - MIN) / (MAX - MIN)) * 100}%` }}>
                    {lakh(tick)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lp-budget-cols">
            {sorted.map((column) => (
              <div key={column.fit} className={`lp-budget-col lp-budget-${column.fit}`}>
                <div className="lp-budget-col-head">
                  <span className="lp-budget-mark" aria-hidden="true">
                    {column.fit === "full" ? <Icon name="check" /> : column.fit === "some" ? "½" : "×"}
                  </span>
                  <strong title={column.hint}>{column.title}</strong>
                  <span className="lp-budget-count" aria-label={countries(column.list.length)}>
                    {column.list.length}
                  </span>
                </div>
                {/* The ghost list holds every country, so each column keeps the height it needs at its
                    fullest and the card never changes size as the slider moves. */}
                <div className="lp-budget-slot">
                  <ul className="lp-budget-list lp-budget-ghost" aria-hidden="true">
                    {priced.map((country) => (
                      <li key={country.slug}>
                        <span className="lp-budget-item">
                          <span className="lp-budget-thumb" />
                          <span className="lp-budget-name">{country.short}</span>
                          <span className="lp-budget-range-label">
                            ₹{country.tuitionLakhs[0]}–{country.tuitionLakhs[1]} L
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <ul className="lp-budget-list" aria-label={column.title}>
                    {column.list.map((country) => (
                      <li
                        key={country.slug}
                        ref={(element) => {
                          if (element) items.current.set(country.slug, element);
                          else items.current.delete(country.slug);
                        }}
                      >
                        <button
                          type="button"
                          className={`lp-budget-item${selected === country.name ? " is-picked" : ""}`}
                          onClick={() => {
                            track("lp_destination_pick", { destination: country.name, from: "budget" });
                            chooseDestination(country.name);
                          }}
                          aria-label={`${country.name}: usual tuition ${lakh(country.tuitionLakhs[0])} to ${lakh(country.tuitionLakhs[1])} a year. Add to your enquiry.`}
                        >
                          <Picture photo={{ ...country.photo, alt: "" }} sizes="1.5rem" className="lp-budget-thumb" />
                          <span className="lp-budget-name">{country.short}</span>
                          <span className="lp-budget-range-label">
                            ₹{country.tuitionLakhs[0]}–{country.tuitionLakhs[1]} L
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {column.list.length === 0 ? <p className="lp-budget-empty">None at {lakh(budget)}</p> : null}
                </div>
              </div>
            ))}
          </div>

          {/* Phones: one fixed list, each country tagged by how it fits, so nothing moves. */}
          <ul className="lp-budget-phone">
            {[...priced]
              .sort((a, b) => a.tuitionLakhs[0] - b.tuitionLakhs[0])
              .map((country) => {
                const fit = fitFor(country.tuitionLakhs, budget);
                return (
                  <li key={country.slug}>
                    <button
                      type="button"
                      className={`lp-budget-row lp-budget-row-${fit}${selected === country.name ? " is-picked" : ""}`}
                      onClick={() => {
                        track("lp_destination_pick", { destination: country.name, from: "budget" });
                        chooseDestination(country.name);
                      }}
                      aria-label={`${country.name}: usual tuition ${lakh(country.tuitionLakhs[0])} to ${lakh(country.tuitionLakhs[1])} a year. ${tags[fit]}. Add to your enquiry.`}
                    >
                      <Picture photo={{ ...country.photo, alt: "" }} sizes="1.5rem" className="lp-budget-thumb" />
                      <span className="lp-budget-name">{country.short}</span>
                      <span className="lp-budget-range-label">
                        ₹{country.tuitionLakhs[0]}–{country.tuitionLakhs[1]} L
                      </span>
                      <span className="lp-budget-tag" aria-hidden="true">
                        {tags[fit]}
                      </span>
                    </button>
                  </li>
                );
              })}
          </ul>

          <div className="lp-budget-foot">
            <p className="lp-budget-summary" aria-live="polite">
              {summary}
            </p>
            <button
              type="button"
              className="lp-btn lp-btn-light"
              onClick={() => {
                track("lp_budget_cta", { budget });
                chooseTopic(`a yearly tuition budget of about ${lakh(budget)}`);
              }}
            >
              Plan around this budget <Arrow />
            </button>
            <p className="lp-budget-note">
              Tap a country to add it to your enquiry. Tuition only, a year; living costs are extra. Ranges checked against
              Study UK, College Board, Statistics Canada, Study Australia, Education in Ireland, Campus France and Study
              with New Zealand, and converted at reference rates of {inrRatesDate}. Your offer letter has the real figure.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
