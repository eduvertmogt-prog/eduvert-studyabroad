import { serviceCards } from "../../lib/landing";
import { Arrow, Icon, SectionLabel, rise } from "./bits";
import { CtaLink } from "./cta-link";

export function ServiceGrid() {
  return (
    <section className="lp-sec lp-services" aria-labelledby="lp-services-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head">
          <div>
            <SectionLabel>Services</SectionLabel>
            <h2 className="lp-h2 lp-rise" id="lp-services-title" style={rise(1)}>
              Support for every step <span className="lp-accent">of your plan.</span>
            </h2>
          </div>
          <div className="lp-sec-aside lp-rise" style={rise(2)}>
            <p className="lp-intro">From choosing a course to the last checks before you fly, one counselling team works through it with you.</p>
          </div>
        </div>

        <ul className="lp-cards">
          {serviceCards.map((card, index) => (
            <li key={card.title} className="lp-rise" style={rise(index + 2)}>
              <div className="lp-card">
                <span className="lp-card-icon">
                  <Icon name={card.icon} />
                </span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="lp-center lp-rise" style={rise(8)}>
          <CtaLink className="lp-btn" from="services">
            Talk to a Counsellor <Arrow />
          </CtaLink>
        </div>
      </div>
    </section>
  );
}
