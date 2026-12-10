import { fundingRoutes } from "../../lib/landing-plan";
import { Arrow, Icon, rise } from "./bits";
import { TopicButton } from "./topic-button";

/** The two ways families usually fund study abroad, with plain limits on what Eduvert can do. */
export function FundingRoutes() {
  return (
    <section className="lp-sec lp-funding" aria-labelledby="lp-funding-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-plain-head">
          <h2 className="lp-h2 lp-rise" id="lp-funding-title" style={rise(1)}>
            Scholarships <span className="lp-accent">and</span> <br className="lp-br" />
            <span className="lp-accent">education loans.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Two ways families usually fund study abroad. We help you find what fits your profile and prepare the paperwork.
          </p>
        </div>

        <ul className="lp-cards lp-cards-2">
          {fundingRoutes.map((route, index) => (
            <li key={route.title} className="lp-card lp-rise" style={rise(index + 3)}>
              <div className="lp-card-top">
                <span className="lp-card-icon">
                  <Icon name={route.icon} />
                </span>
                <h3 className="lp-card-title">{route.title}</h3>
              </div>
              <ul className="lp-ticks">
                {route.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <p className="lp-funding-note lp-rise" style={rise(5)}>
          Scholarships are awarded by universities and other bodies, and loans are approved by lenders. Eduvert does not lend
          money and cannot promise any award or amount.
        </p>
        <div className="lp-sec-actions lp-rise" style={rise(6)}>
          <TopicButton className="lp-btn" from="funding" topic="scholarships and education loans">
            Ask about funding options <Arrow />
          </TopicButton>
        </div>
      </div>
    </section>
  );
}
