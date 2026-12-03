"use client";

import { concerns } from "../../lib/landing";
import { chooseTopic, track } from "../../lib/landing-actions";
import { Icon, SectionLabel, rise } from "./bits";

/** Common worries, each with a one-tap way to put it to a counsellor. */
export function Concerns() {
  return (
    <section className="lp-sec lp-concerns" aria-labelledby="lp-concerns-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head lp-sec-head-center">
          <SectionLabel>Common worries</SectionLabel>
          <h2 className="lp-h2 lp-rise" id="lp-concerns-title" style={rise(1)}>
            Whatever is holding you back, <span className="lp-accent">ask it first.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Most study abroad plans stall on the same few questions. Pick yours and it goes straight into your enquiry.
          </p>
        </div>

        <ul className="lp-worries">
          {concerns.map((concern, index) => (
            <li key={concern.topic} className="lp-rise" style={rise(index + 2)}>
              <button
                type="button"
                className="lp-worry"
                onClick={() => {
                  track("lp_topic_pick", { topic: concern.topic });
                  chooseTopic(concern.topic);
                }}
              >
                <span className="lp-worry-icon">
                  <Icon name={concern.icon} />
                </span>
                <span className="lp-worry-q">{concern.question}</span>
                <span className="lp-worry-a">{concern.answer}</span>
                <span className="lp-worry-cta">
                  Ask about this <span className="lp-arrow" aria-hidden="true">→</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
