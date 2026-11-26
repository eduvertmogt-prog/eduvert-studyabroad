import { contact } from "../../lib/site";
import { WhatsAppIcon } from "./bits";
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
          <a
            className="lp-head-wa"
            href={contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp Eduvert on ${contact.phoneDisplay}`}
          >
            <WhatsAppIcon />
            <span className="lp-head-wa-text" aria-hidden="true">
              <span>WhatsApp</span>
              <span className="lp-head-wa-num">{contact.phoneDisplay}</span>
            </span>
          </a>
          {variant === "landing" ? (
            <CtaLink className="lp-btn lp-btn-sm lp-head-cta">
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
