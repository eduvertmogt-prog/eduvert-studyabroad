"use client";

import { useEffect, useState } from "react";
import { type IntakeStage, intakeStages } from "../../lib/landing-plan";
import { Arrow, Icon, rise } from "./bits";
import { TopicButton } from "./topic-button";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The September intake worth aiming for: this year's until it starts, then next year's. */
function targetYear(now: Date) {
  return now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear();
}

/** Months since year 0, for comparing a date with a stage's start. */
const stamp = (year: number, month: number) => year * 12 + month;

function stageLabel(stage: IntakeStage, year: number, first: boolean, now: Date) {
  const [fromYear, fromMonth] = stage.from;
  const [toYear, toMonth] = stage.to;
  const end = `${months[toMonth]} ${year + toYear}`;
  const start = stamp(year + fromYear, fromMonth);
  // The first stage runs from whenever the visitor arrives, so it reads "Now".
  if (first && stamp(now.getFullYear(), now.getMonth()) >= start) return `Now – ${end}`;
  return `${months[fromMonth]} – ${end}`;
}

/**
 * A typical plan for the next September intake, working back from it, with the visitor's
 * place on it marked. No deadline or offer: just how close the intake really is. The date is
 * read again in the browser, so a cached page still marks the right stage.
 */
export function IntakeTimeline() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => setNow(new Date()), []);

  const year = targetYear(now);
  const today = stamp(now.getFullYear(), now.getMonth());
  // The visitor is in the latest stage that has started.
  let here = -1;
  intakeStages.forEach((stage, index) => {
    if (today >= stamp(year + stage.from[0], stage.from[1])) here = index;
  });

  return (
    <section className="lp-sec lp-intake" aria-labelledby="lp-intake-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-plain-head">
          <h2 className="lp-h2 lp-rise" id="lp-intake-title" style={rise(1)}>
            Aiming for <br className="lp-br" />
            <span className="lp-accent">September {year}?</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            The main intake for the UK, Ireland, Canada and the USA starts around September. Here is a typical plan,
            working back from that date.
          </p>
        </div>

        <ol className="lp-timeline">
          {intakeStages.map((stage, index) => (
            <li
              key={stage.title}
              className={`lp-rise${index === here ? " is-here" : ""}${index < here ? " is-past" : ""}`}
              style={rise(index + 3)}
              aria-current={index === here ? "step" : undefined}
            >
              <span className="lp-timeline-dot" aria-hidden="true">
                <Icon name={stage.icon} />
              </span>
              <span className="lp-timeline-text">
                <span className="lp-timeline-when">
                  {stageLabel(stage, year, index === 0, now)}
                  {index === here ? <span className="lp-timeline-here">You are here</span> : null}
                </span>
                <strong>{stage.title}</strong>
                <span>{stage.text}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="lp-timeline-note lp-rise" style={rise(9)}>
          Typical timings only. Deadlines differ by country, university and course.
        </p>
        <div className="lp-sec-actions lp-rise" style={rise(10)}>
          <TopicButton className="lp-btn" from="intake" topic={`what's realistic for the September ${year} intake`}>
            Check what’s realistic for my intake <Arrow />
          </TopicButton>
        </div>
      </div>
    </section>
  );
}
