import { approach } from "../../lib/landing";
import { landingFormId } from "../../lib/landing-actions";
import { Icon, rise } from "./bits";
import { LandingForm } from "./landing-form";

/**
 * The enquiry, in one card: the five steps drawn as a route on the hero's deep ink, the
 * form beside it. The form never waits on the scroll reveal, so it is always ready to use.
 */
export function BookingBand() {
  return (
    <section className="lp-book" aria-labelledby="lp-book-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-book-card">
          <div className="lp-book-side">
            <svg className="lp-book-arcs" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
              <circle cx="300" cy="300" r="180" />
              <circle cx="300" cy="300" r="250" />
              <ellipse cx="300" cy="300" rx="250" ry="96" />
              <ellipse cx="300" cy="300" rx="96" ry="250" />
            </svg>
            <p className="lp-label lp-label-light lp-rise">
              <span>How it works</span>
            </p>
            <h2 className="lp-book-title lp-rise" id="lp-book-title" style={rise(1)}>
              Your journey, <span className="lp-accent">step by step.</span>
            </h2>
            <ol className="lp-route">
              {approach.map((step, index) => (
                <li key={step.title} className="lp-rise" style={rise(index + 2)}>
                  <span className="lp-route-dot" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="lp-route-text">
                    <strong>{step.title}</strong>
                    <span>{step.short}</span>
                  </span>
                </li>
              ))}
              <li className="lp-route-end lp-rise" style={rise(approach.length + 2)}>
                <span className="lp-route-dot" aria-hidden="true">
                  <Icon name="plane" />
                </span>
                <span className="lp-route-text">
                  <strong>Pre-departure</strong>
                  <span>Practical checks before you fly.</span>
                </span>
              </li>
            </ol>
          </div>

          <div className="lp-book-form" id={landingFormId}>
            <LandingForm />
          </div>
        </div>
      </div>
    </section>
  );
}
