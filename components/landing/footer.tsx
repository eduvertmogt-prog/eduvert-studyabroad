import { contact, legalLinks } from "../../lib/site";
import { WhatsAppIcon } from "./bits";

const legal = legalLinks.filter((link) => link.href === "/privacy-policy" || link.href === "/terms-and-conditions");

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="lp-foot" data-dock="foot">
      <div className="lp-wrap">
        <div className="lp-foot-top">
          <span className="brand-logo lp-logo lp-foot-logo">
            <img src="/brand/eduvert-logo.png" alt="Eduvert Overseas Education" width={500} height={500} loading="lazy" />
          </span>
          <dl className="lp-foot-contact">
            <div>
              <dt>Call</dt>
              <dd>
                <a href={contact.phoneHref}>{contact.phoneDisplay}</a>
              </dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a className="lp-foot-wa" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Message us
                </a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={contact.emailHref}>{contact.email}</a>
              </dd>
            </div>
            <div className="lp-foot-address">
              <dt>Visit</dt>
              <dd>{contact.address}</dd>
            </div>
          </dl>
        </div>
        <div className="lp-foot-base">
          <p>© {year} Eduvert Overseas Education</p>
          <ul>
            {legal.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
