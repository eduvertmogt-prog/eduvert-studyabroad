import { type LandingPhoto, peoplePhotos } from "../../lib/landing";
import { contact } from "../../lib/site";
import { Arrow, Picture, WhatsAppIcon } from "./bits";
import { CtaLink } from "./cta-link";
import { DestinationChips } from "./destination-chips";
import { RotatingWord } from "./rotating-word";

type HeroCountry = { name: string; short: string; photo: LandingPhoto };

/**
 * A full-bleed photograph on deep ink, the copy on the dark side of the fade. The proof
 * points live in the bar that overlaps the hero's lower edge, so the hero itself stays short.
 */
export function LandingHero({ countries }: { countries: HeroCountry[] }) {
  const words = countries.map((country) => (country.short.length <= 3 ? `the ${country.short}` : country.short));

  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-hero-media" aria-hidden="true">
        <Picture photo={{ ...peoplePhotos.student, alt: "" }} sizes="(min-width: 960px) 60vw, 100vw" eager />
      </div>
      <svg className="lp-hero-arcs" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
        <circle cx="300" cy="300" r="180" />
        <circle cx="300" cy="300" r="250" />
        <ellipse cx="300" cy="300" rx="250" ry="96" />
        <ellipse cx="300" cy="300" rx="96" ry="250" />
      </svg>

      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow lp-enter" style={{ animationDelay: "40ms" }}>
            <span className="lp-eyebrow-dot" aria-hidden="true" />
            Study abroad counselling · Navi Mumbai
          </p>
          <h1 className="lp-hero-title" id="lp-hero-title">
            <span className="sr-only">Study abroad with a plan built around you.</span>
            <span aria-hidden="true">
              <span className="lp-line">
                <span style={{ animationDelay: "80ms" }}>Study in</span>
              </span>
              <span className="lp-line">
                <span className="lp-accent" style={{ animationDelay: "170ms" }}>
                  <RotatingWord words={words} />
                </span>
              </span>
              <span className="lp-line">
                <span style={{ animationDelay: "260ms" }}>Planned around you.</span>
              </span>
            </span>
          </h1>
          <p className="lp-hero-lede lp-enter" style={{ animationDelay: "360ms" }}>
            Talk to an Eduvert counsellor about the right country, course and university for your profile, then get help
            with applications, funding and visa preparation.
          </p>
          <div className="lp-hero-actions lp-enter" style={{ animationDelay: "460ms" }}>
            <CtaLink className="lp-btn lp-btn-light lp-btn-lg" from="hero">
              Get Free Counselling <Arrow />
            </CtaLink>
            <a
              className="lp-quick lp-quick-wa"
              href={contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-track="lp_whatsapp"
              data-from="hero"
            >
              <WhatsAppIcon />
              <span>
                <small>Chat on WhatsApp</small>
                {contact.phoneDisplay}
              </span>
            </a>
          </div>
          <div className="lp-hero-foot lp-enter" style={{ animationDelay: "560ms" }}>
            <p className="lp-mini" id="lp-hero-dest">
              Counselling for
            </p>
            <DestinationChips names={countries.map((country) => country.name)} labelledBy="lp-hero-dest" />
          </div>
        </div>

        <div className="lp-hero-badge lp-enter" style={{ animationDelay: "700ms" }} aria-hidden="true">
          <div className="lp-float">
            <span className="lp-float-faces">
              {countries.slice(0, 4).map((country) => (
                <Picture key={country.name} photo={{ ...country.photo, alt: "" }} sizes="2rem" />
              ))}
            </span>
            <span>
              <strong>7 destinations</strong>
              <small>UK, USA, Canada and more</small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
