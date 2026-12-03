import { contact } from "../../lib/site";
import { Arrow, Icon, rise } from "./bits";
import { CtaLink } from "./cta-link";

export function FinalCta() {
  return (
    <section className="lp-final" aria-labelledby="lp-final-title" data-reveal data-dock="end">
      <svg className="lp-final-rings" viewBox="0 0 240 200" aria-hidden="true" focusable="false">
        <circle cx="86" cy="86" r="64" />
        <circle cx="130" cy="78" r="64" />
        <circle cx="110" cy="118" r="64" />
      </svg>
      <div className="lp-wrap lp-final-in">
        <div className="lp-final-copy">
          <p className="lp-label lp-label-light lp-rise">
            <span>Free counselling · no obligation</span>
          </p>
          <h2 className="lp-final-title" id="lp-final-title">
            <span className="lp-line lp-rise" style={rise(1)}>
              <span>Your next chapter</span>
            </span>{" "}
            <span className="lp-line lp-rise" style={rise(2)}>
              <span>starts with a</span>
            </span>{" "}
            <span className="lp-line lp-rise" style={rise(3)}>
              <span>conversation.</span>
            </span>
          </h2>
          <div className="lp-final-actions lp-rise" style={rise(4)}>
            <CtaLink className="lp-btn lp-btn-light" from="final">
              Get Free Counselling <Arrow />
            </CtaLink>
            <a className="lp-textlink lp-textlink-light" href={contact.phoneHref} data-track="lp_call" data-from="final">
              <Icon name="phone" /> Call {contact.phoneDisplay}
            </a>
            <a
              className="lp-textlink lp-textlink-light"
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-track="lp_whatsapp"
              data-from="final"
            >
              Message on WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
