import { contact } from "../../lib/site";
import { landingFormId } from "../../lib/landing-actions";
import { DestinationChips } from "./destination-chips";
import { LandingForm } from "./landing-form";
import { NextSteps } from "./next-steps";

export function LandingHero({ countryNames }: { countryNames: string[] }) {
  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-hero-panel" aria-hidden="true" />

      <div className="lp-hero-copy">
        <p className="lp-eyebrow lp-enter" style={{ animationDelay: "40ms" }}>
          <span className="lp-eyebrow-rule" aria-hidden="true" />
          Study Abroad Counselling
        </p>
        <h1 className="lp-hero-title" id="lp-hero-title">
          <span className="lp-line">
            <span style={{ animationDelay: "80ms" }}>Your Ambitions</span>
          </span>{" "}
          <span className="lp-line">
            <span style={{ animationDelay: "170ms" }}>Deserve a</span>
          </span>{" "}
          <span className="lp-line">
            <span className="lp-accent" style={{ animationDelay: "260ms" }}>
              Bigger World.
            </span>
          </span>
        </h1>
        <p className="lp-hero-lede lp-enter" style={{ animationDelay: "380ms" }}>
          From finding the right university to preparing your application, Eduvert helps you navigate the decisions that
          shape your international education journey.
        </p>
        <div className="lp-hero-actions lp-enter" style={{ animationDelay: "460ms" }}>
          <a className="lp-textlink" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
            <span className="lp-textlink-muted">Prefer to talk first?</span>{" "}
            <span className="lp-nowrap">
              Chat on WhatsApp <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>
      </div>

      <div className="lp-hero-form" id={landingFormId}>
        <LandingForm />
      </div>

      <div className="lp-hero-next lp-enter" style={{ animationDelay: "560ms" }}>
        <p className="lp-mini">What happens next</p>
        <NextSteps />
      </div>

      <div className="lp-hero-foot">
        <p className="lp-mini" id="lp-hero-dest">
          Counselling for
        </p>
        <DestinationChips names={countryNames} labelledBy="lp-hero-dest" />
      </div>
    </section>
  );
}
