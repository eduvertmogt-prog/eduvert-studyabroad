"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { type LandingCountry, inrRatesDate } from "../../lib/landing";
import { chooseDestination, chooseTopic, destinationSyncEvent, scrollToEnquiry, track } from "../../lib/landing-actions";
import { Arrow, Icon, Picture, rise } from "./bits";

/** The slider runs from MIN to MAX lakhs a year. */
const MIN = 2;
const MAX = 80;
const START = 30;

type Fit = "full" | "some" | "above";
type Range = [number, number];
type Priced = LandingCountry & { tuitionLakhs: Range; totalLakhs: Range };

const tags: Record<Fit, string> = { full: "Fits", some: "Some courses", above: "Above budget" };

const lakh = (value: number) => `₹${value} L`;

function fitFor(range: Range, budget: number): Fit {
  if (range[1] <= budget) return "full";
  if (range[0] <= budget) return "some";
  return "above";
}

/**
 * A budget planner in two halves. The dark panel holds the controls and the answer: the
 * budget, what it covers, and how many countries it reaches. Beside it, a bar per country
 * on its own scale, with the budget drawn as one line through all of them. Every row is
 * always present, so nothing jumps as the slider moves; tapping a row adds that country to
 * the enquiry.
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

  function setMode(living: boolean) {
    if (living === withLiving) return;
    setWithLiving(living);
    track("lp_budget_living", { on: living });
  }

  const rangeOf = (country: Priced) => (withLiving ? country.totalLakhs : country.tuitionLakhs);
  const rows = [...priced]
    .sort((a, b) => rangeOf(a)[0] - rangeOf(b)[0])
    .map((country) => ({ country, range: rangeOf(country), fit: fitFor(rangeOf(country), budget) }));
  const full = rows.filter((row) => row.fit === "full").length;
  const some = rows.filter((row) => row.fit === "some").length;
  const above = rows.length - full - some;
  const what = withLiving ? "tuition and living costs" : "tuition";

  // The bars get a scale that fits the data in view, in steps of 20 lakhs.
  const top = Math.max(20, Math.ceil(Math.max(...rows.map((row) => row.range[1])) / 20) * 20);
  const ticks = Array.from({ length: top / 20 + 1 }, (_, index) => index * 20);
  const at = (value: number) => `${((Math.min(Math.max(value, 0), top) / top) * 100).toFixed(2)}%`;
  const slider = `${(((budget - MIN) / (MAX - MIN)) * 100).toFixed(2)}%`;
  const beyond = budget > top;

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
            Set a yearly budget and see where it reaches. Each bar is a country’s usual yearly cost in rupees.
          </p>
        </div>

        <div className="lp-plan lp-rise" style={rise(3)}>
          <div className="lp-plan-panel">
            <label className="lp-plan-label" htmlFor="lp-budget-range">
              Your budget a year
            </label>
            <p className="lp-plan-amount" aria-hidden="true">
              {lakh(budget)}
            </p>
            <input
              id="lp-budget-range"
              className="lp-plan-range"
              type="range"
              min={MIN}
              max={MAX}
              step={1}
              value={budget}
              style={{ "--pct": slider } as CSSProperties}
              aria-valuetext={`${budget} lakh rupees a year`}
              onChange={(event) => onBudget(Number(event.target.value))}
            />
            <div className="lp-plan-ends" aria-hidden="true">
              <span>{lakh(MIN)}</span>
              <span>{lakh(MAX)}</span>
            </div>

            <fieldset className="lp-plan-mode">
              <legend className="sr-only">What the budget covers</legend>
              <label>
                <input type="radio" name="lp-plan-mode" checked={!withLiving} onChange={() => setMode(false)} />
                <span>Tuition</span>
              </label>
              <label>
                <input type="radio" name="lp-plan-mode" checked={withLiving} onChange={() => setMode(true)} />
                <span>Tuition + living</span>
              </label>
            </fieldset>

            <div className="lp-plan-answer">
            <dl className="lp-plan-stats" aria-live="polite">
              <div>
                <dt>Fully within budget</dt>
                <dd>
                  {full}
                  <span> / {rows.length}</span>
                </dd>
              </div>
              <div>
                <dt>Some courses within it</dt>
                <dd>
                  {some}
                  <span> / {rows.length}</span>
                </dd>
              </div>
            </dl>
            {reassure ? (
              <p className="lp-plan-reassure">
                Scholarships and funding can change the picture, so talk to a counsellor before ruling a country out.
              </p>
            ) : null}

            <button
              type="button"
              className="lp-btn lp-btn-light lp-plan-cta"
              onClick={(event) => {
                track("lp_budget_cta", { budget, withLiving });
                chooseTopic(`a yearly budget of about ${lakh(budget)} for ${what}`);
                scrollToEnquiry(event);
              }}
            >
              Plan around {lakh(budget)} <Arrow />
            </button>
            </div>
          </div>

          <div className="lp-plan-chart" style={{ "--line": at(budget) } as CSSProperties} data-beyond={beyond}>
            <div className="lp-plan-rows">
              <span className="lp-plan-line" aria-hidden="true">
                <span>{beyond ? `${lakh(budget)} →` : lakh(budget)}</span>
              </span>
              <ul aria-label={`Destinations by usual yearly ${what}`}>
                {rows.map(({ country, range, fit }) => {
                  const picked = selected === country.name;
                  return (
                    <li key={country.slug}>
                      <button
                        type="button"
                        className={`lp-plan-row lp-plan-${fit}${picked ? " is-picked" : ""}`}
                        style={{ "--from": at(range[0]), "--to": at(range[1]), "--in": at(Math.min(Math.max(budget, range[0]), range[1])) } as CSSProperties}
                        onClick={() => {
                          track("lp_destination_pick", { destination: country.name, from: "budget" });
                          chooseDestination(country.name);
                        }}
                        aria-label={`${country.name}: usual ${what} ${lakh(range[0])} to ${lakh(range[1])} a year. ${tags[fit]} at ${lakh(budget)}. ${picked ? "In your enquiry." : "Add to your enquiry."}`}
                      >
                        <span className="lp-plan-who">
                          <Picture photo={{ ...country.photo, alt: "" }} sizes="2.25rem" className="lp-plan-thumb" />
                          <span className="lp-plan-name">{country.short}</span>
                          <span className="lp-plan-span">
                            ₹{range[0]}–{range[1]} L
                          </span>
                          <span className="lp-plan-tag">
                            {picked ? (
                              <>
                                <Icon name="check" /> In enquiry
                              </>
                            ) : (
                              tags[fit]
                            )}
                          </span>
                        </span>
                        <span className="lp-plan-track" aria-hidden="true">
                          <span className="lp-plan-bar" />
                          <span className="lp-plan-fill" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="lp-plan-scale" aria-hidden="true">
              {ticks.map((tick) => (
                <span key={tick} style={{ left: at(tick) }}>
                  {tick === 0 ? "₹0" : lakh(tick)}
                </span>
              ))}
            </div>
            <p className="lp-plan-hint">Tap a country to add it to your enquiry.</p>
          </div>
        </div>

        <details className="lp-plan-note">
          <summary>How these ranges were worked out</summary>
          <p>
            “Fits” means the country’s usual range is within your budget; “some courses” means its cheaper end is. Ranges
            are checked against Study UK, College Board, Statistics Canada, Study Australia, Education in Ireland, Campus
            France and Study with New Zealand, and converted at reference rates of {inrRatesDate}. Your offer letter has the
            real figure.
          </p>
        </details>
      </div>
    </section>
  );
}
