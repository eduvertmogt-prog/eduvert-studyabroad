import { landingWhatsappHref } from "../../lib/landing";
import { sessionLength, sessionParts } from "../../lib/landing-plan";
import { Arrow, Icon, WhatsAppIcon, rise } from "./bits";
import { CtaLink } from "./cta-link";
import { Pending, showPending } from "./pending";

/** What the free session covers, before anyone shares a number: before, during and after. */
export function SessionPlan() {
  return (
    <section className="lp-sec lp-session" aria-labelledby="lp-session-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-plain-head">
          <h2 className="lp-h2 lp-rise" id="lp-session-title" style={rise(1)}>
            What happens in <br className="lp-br" />
            your <span className="lp-accent">free session.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            One to one, free, and no obligation. Bring a parent if you like.
          </p>
        </div>

        <ol className="lp-cards lp-cards-3">
          {sessionParts.map((part, index) => {
            const points = part.points.filter((point) => !point.pending || showPending);
            return (
              <li key={part.when} className="lp-card lp-rise" style={rise(index + 3)}>
                <div className="lp-card-top">
                  <span className="lp-card-icon">
                    <Icon name={part.icon} />
                  </span>
                  <span>
                    <span className="lp-card-when">
                      {part.when}
                      {part.when === "During" && sessionLength ? <> · {sessionLength}</> : null}
                    </span>
                    <h3 className="lp-card-title">{part.title}</h3>
                  </span>
                </div>
                <ul className="lp-ticks">
                  {points.map((point) => (
                    <li key={point.text}>
                      <Icon name="check" />
                      {point.pending ? <Pending>{point.text}</Pending> : <span>{point.text}</span>}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        <div className="lp-sec-actions lp-rise" style={rise(6)}>
          <CtaLink className="lp-btn" from="session">
            Book my free session <Arrow />
          </CtaLink>
          <a
            className="lp-textlink lp-textlink-wa"
            href={landingWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            data-track="lp_whatsapp"
            data-from="session"
          >
            <WhatsAppIcon /> Ask on WhatsApp first
          </a>
        </div>
      </div>
    </section>
  );
}
