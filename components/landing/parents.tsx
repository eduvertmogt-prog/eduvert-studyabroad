import { landingWhatsappHref } from "../../lib/landing";
import { parentPoints } from "../../lib/landing-plan";
import { Arrow, Icon, WhatsAppIcon, rise } from "./bits";
import { TopicButton } from "./topic-button";

/** Parents often decide and pay, so they get a section of their own. */
export function ForParents() {
  return (
    <section className="lp-sec lp-parents" aria-labelledby="lp-parents-title" data-reveal>
      <div className="lp-wrap lp-parents-grid">
        <div className="lp-parents-copy">
          <h2 className="lp-h2 lp-rise" id="lp-parents-title" style={rise(1)}>
            For parents: <span className="lp-accent">what you’ll want to know.</span>
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Most families decide together. Come to the first session with your son or daughter, or talk to us on your own
            first.
          </p>
          <div className="lp-sec-actions lp-rise" style={rise(3)}>
            <TopicButton className="lp-btn" from="parents" topic="a session together with my son or daughter">
              Book a session together <Arrow />
            </TopicButton>
            <a
              className="lp-textlink lp-textlink-wa"
              href={landingWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-track="lp_whatsapp"
              data-from="parents"
            >
              <WhatsAppIcon /> WhatsApp us
            </a>
          </div>
        </div>

        <ul className="lp-cards lp-cards-parents">
          {parentPoints.map((point, index) => (
            <li key={point.title} className="lp-card lp-rise" style={rise(index + 3)}>
              <div className="lp-card-top">
                <span className="lp-card-icon">
                  <Icon name={point.icon} />
                </span>
                <h3 className="lp-card-title">{point.title}</h3>
              </div>
              <p className="lp-card-text">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
