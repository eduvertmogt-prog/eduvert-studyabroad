"use client";

import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { type LandingCountry, inrRatesDate } from "../../lib/landing";
import { chooseDestination, chooseTopic, destinationSyncEvent, scrollToEnquiry, track } from "../../lib/landing-actions";
import { Arrow, Picture, rise } from "./bits";

/** The slider and every bar share one axis, from MIN to MAX lakhs a year. */
const MIN = 2;
const MAX = 80;
const START = 30;
const TICKS = [10, 20, 40, 60, 80];

type Fit = "full" | "some" | "above";
type Range = [number, number];
type Priced = LandingCountry & { tuitionLakhs: Range; totalLakhs: Range };

const tags: Record<Fit, string> = { full: "Fits", some: "Some courses", above: "Above budget" };

const lakh = (value: number) => `₹${value} L`;
const countries = (count: number) => (count === 1 ? "1 country" : `${count} countries`);
const place = (value: number) => `${(((Math.min(Math.max(value, MIN), MAX) - MIN) / (MAX - MIN)) * 100).toFixed(2)}%`;

function fitFor(range: Range, budget: number): Fit {
  if (range[1] <= budget) return "full";
  if (range[0] <= budget) return "some";
  return "above";
}

/**
 * A budget slider over a bar per destination: each bar is that country's usual yearly cost
 * in rupees, and the slider draws the budget line through all of them, so the share of each
 * bar inside the budget tells the story. Tuition only by default; living costs can be added.
 * Every row is always present, so the card never changes size as the slider moves.
 */
export function BudgetFinder({ countries: all }: { countries: LandingCountry[] }) {
  const priced = all.filter(
    (country): country is Priced => Array.isArray(country.tuitionLakhs) && Array.isArray(country.totalLakhs),
  );
  const [budget, setBudget] = useState(START);
  const [withLiving, setWithLiving] = useState(false);
  const [selected, setSelected] = useState("");
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const onSync = (event: Event) => setSelected((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationSyncEvent, onSync);
    return () => window.removeEventListener(destinationSyncEvent, onSync);
  }, []);

  function onBudget(value: number) {
    setBudget(value);
    if (!moved) {
      setMoved(true);
      track("lp_budget_use", {});
    }
  }

  const rangeOf = (country: Priced) => (withLiving ? country.totalLakhs : country.tuitionLakhs);
  const rows = [...priced]
    .sort((a, b) => rangeOf(a)[0] - rangeOf(b)[0])
    .map((country) => ({ country, range: rangeOf(country), fit: fitFor(rangeOf(country), budget) }));
  const full = rows.filter((row) => row.fit === "full").length;
  const some = rows.filter((row) => row.fit === "some").length;
  const above = rows.length - full - some;
  const what = withLiving ? "tuition and living costs" : "tuition";

  let summary: ReactNode;
  if (full === rows.length) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>all {rows.length} countries</em> fit across their usual {what}.
      </>
    );
  } else if (full > 0) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>{countries(full)}</em> fit across the usual {what}
        {some > 0 ? (
          <>
            , and <em>{some} more</em> {some === 1 ? "has" : "have"} courses within it
          </>
        ) : null}
        .
      </>
    );
  } else if (some > 0) {
    summary = (
      <>
        At {lakh(budget)} a year, <em>{countries(some)}</em> {some === 1 ? "has" : "have"} courses within your budget
        for {what}.
      </>
    );
  } else {
    summary = <>Below the usual ranges for {what}.</>;
  }
  // Reassurance belongs wherever most of the list sits above the line, not only when nothing fits.
  const reassure = above * 2 >= rows.length;

  return (
    <section className="lp-sec lp-budget" id="budget" aria-labelledby="lp-budget-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head lp-budget-head">
          <h2 className="lp-h2 lp-rise" id="lp-budget-title" style={rise(1)}>
            How far does your <span className="lp-accent">budget go?</span>
          </h2>
          <p className="lp-intro lp-sec-aside lp-rise" style={rise(2)}>
            Move the slider. Each bar is a country’s usual yearly cost in rupees; the part left of the line fits your budget.
          </p>
        </div>

        <div className="lp-budget-card lp-rise" style={{ ...rise(3), "--pct": place(budget) } as CSSProperties}>
          <div className="lp-budget-top">
            <div className="lp-budget-readout">
              <label className="lp-budget-label" htmlFor="lp-budget-range">
                Your budget a year
              </label>
              <p className="lp-budget-amount" aria-hidden="true">
                {lakh(budget)}
              </p>
            </div>
            <div className="lp-budget-axis">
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
                  <span key={tick} style={{ left: place(tick) }}>
                    {lakh(tick)}
                  </span>
                ))}
              </div>
            </div>
            <label className="lp-budget-toggle">
              <input
                type="checkbox"
                checked={withLiving}
                onChange={(event) => {
                  setWithLiving(event.target.checked);
                  track("lp_budget_living", { on: event.target.checked });
                }}
              />
              <span className="lp-budget-switch" aria-hidden="true" />
              Add living costs
            </label>
          </div>

          <ul className="lp-budget-rows" aria-label={`Destinations by usual yearly ${what}`}>
            {rows.map(({ country, range, fit }) => {
              const inside = Math.min(Math.max(budget, range[0]), range[1]);
              return (
                <li key={country.slug}>
                  <button
                    type="button"
                    className={`lp-budget-row lp-budget-${fit}${selected === country.name ? " is-picked" : ""}`}
                    style={
                      {
                        "--from": place(range[0]),
                        "--to": place(range[1]),
                        "--in": place(inside),
                      } as CSSProperties
                    }
                    onClick={() => {
                      track("lp_destination_pick", { destination: country.name, from: "budget" });
                      chooseDestination(country.name);
                    }}
                    aria-label={`${country.name}: usual ${what} ${lakh(range[0])} to ${lakh(range[1])} a year. ${tags[fit]} at ${lakh(budget)}. Add to your enquiry.`}
                  >
                    <span className="lp-budget-who">
                      <Picture photo={{ ...country.photo, alt: "" }} sizes="1.75rem" className="lp-budget-thumb" />
                      <span>
                        <span className="lp-budget-name">{country.short}</span>
                        <span className="lp-budget-span">
                          ₹{range[0]}–{range[1]} L
                        </span>
                      </span>
                    </span>
                    <span className="lp-budget-track" aria-hidden="true">
                      <span className="lp-budget-bar" />
                      <span className="lp-budget-fill" />
                    </span>
                    <span className="lp-budget-tag" aria-hidden="true">
                      {selected === country.name ? "In enquiry" : tags[fit]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="lp-budget-foot">
            <p className="lp-budget-summary" aria-live="polite">
              {summary}{" "}
              {reassure ? <>Scholarships and funding can change the picture, so talk to a counsellor before ruling a country out.</> : null}
            </p>
            <button
              type="button"
              className="lp-btn"
              onClick={() => {
                track("lp_budget_cta", { budget, withLiving });
                chooseTopic(`a yearly budget of about ${lakh(budget)} for ${what}`);
                scrollToEnquiry();
              }}
            >
              Plan around {lakh(budget)} <Arrow />
            </button>
          </div>
          <p className="lp-budget-note">
            Tap a country to add it to your enquiry. “Fits” means the usual range is within your budget; “some courses” means
            its cheaper end is. Ranges checked against Study UK, College Board, Statistics Canada, Study Australia, Education
            in Ireland, Campus France and Study with New Zealand, and converted at reference rates of {inrRatesDate}. Your
            offer letter has the real figure.
          </p>
        </div>
      </div>
    </section>
  );
}
