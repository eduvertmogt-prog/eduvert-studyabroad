import { landingWhatsappHref } from "../../lib/landing";
import { contact } from "../../lib/site";
import { Icon, WhatsAppIcon, rise } from "./bits";
import { CtaLink } from "./cta-link";

/**
 * The last prompt. By the bottom of the page the form is a long way up, so the quickest
 * routes lead here: WhatsApp first, then a call. The form is still one link away, and the
 * jump to it can be undone with the browser's Back button.
 */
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
          <p className="lp-final-lede lp-rise" style={rise(4)}>
            Free, one to one, and no obligation. Start it on WhatsApp now, or call.
          </p>
          <div className="lp-final-actions lp-rise" style={rise(5)}>
            <a
              className="lp-btn lp-btn-light"
              href={landingWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-track="lp_whatsapp"
              data-from="final"
            >
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
            <a className="lp-textlink lp-textlink-light" href={contact.phoneHref} data-track="lp_call" data-from="final">
              <Icon name="phone" /> Call {contact.phoneDisplay}
            </a>
            <CtaLink className="lp-textlink lp-textlink-light" from="final">
              Or fill in the form <span aria-hidden="true">↑</span>
            </CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
