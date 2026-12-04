import { landingWhatsappHref } from "../../lib/landing";
import { contact } from "../../lib/site";
import { Icon, WhatsAppIcon } from "./bits";
import { CtaLink } from "./cta-link";

export function LandingHeader({ variant = "landing" }: { variant?: "landing" | "thanks" }) {
  const logo = <img src="/brand/eduvert-logo.png" alt="Eduvert Overseas Education" width={500} height={500} />;

  return (
    <header className="lp-head">
      <div className="lp-wrap lp-head-in">
        {variant === "thanks" ? (
          <a href="/" className="brand-logo lp-logo">
            {logo}
          </a>
        ) : (
          <span className="brand-logo lp-logo">{logo}</span>
        )}
        <div className="lp-head-end">
          <a className="lp-head-call" href={contact.phoneHref} data-track="lp_call" data-from="header">
            <Icon name="phone" />
            <span className="lp-head-wa-text">
              <span>Call us</span>
              <span className="lp-head-wa-num">{contact.phoneDisplay}</span>
            </span>
            <span className="sr-only">Call Eduvert on {contact.phoneDisplay}</span>
          </a>
          <a
            className="lp-head-wa"
            href={landingWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp Eduvert on ${contact.phoneDisplay}`}
            data-track="lp_whatsapp"
            data-from="header"
          >
            <WhatsAppIcon />
            <span className="lp-head-wa-label" aria-hidden="true">
              WhatsApp
            </span>
          </a>
          {variant === "landing" ? (
            <CtaLink className="lp-btn lp-btn-sm lp-head-cta" from="header">
              <span className="lp-head-cta-long">Get Free Counselling</span>
              <span className="lp-head-cta-short" aria-hidden="true">
                Free Counselling
              </span>
            </CtaLink>
          ) : null}
        </div>
      </div>
    </header>
  );
}
