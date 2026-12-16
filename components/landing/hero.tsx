import { type LandingPhoto, landingWhatsappHref, peoplePhotos } from "../../lib/landing";
import { contact } from "../../lib/site";
import { heroStory } from "../../lib/landing-plan";
import { Arrow, Icon, Picture, WhatsAppIcon } from "./bits";
import { CtaLink } from "./cta-link";
import { DestinationChips } from "./destination-chips";
import { Pending, showPending } from "./pending";
import { RotatingWord } from "./rotating-word";

type HeroCountry = { name: string; short: string; photo: LandingPhoto };

/**
 * A full-bleed photograph on deep ink, the copy on the dark side of the fade. The proof
 * points live in the bar that overlaps the hero's lower edge, so the hero itself stays short.
 */
export function LandingHero({ countries, proof = true }: { countries: HeroCountry[]; proof?: boolean }) {
  const words = countries.map((country) => (country.short.length <= 3 ? `the ${country.short}` : country.short));

  return (
    <section className="lp-hero" aria-labelledby="lp-hero-title">
      <div className="lp-hero-media" aria-hidden="true">
        <Picture photo={{ ...peoplePhotos.graduate, alt: "" }} sizes="(min-width: 960px) 60vw, 100vw" eager />
      </div>
      <svg className="lp-hero-arcs" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
        <circle cx="300" cy="300" r="180" />
        <circle cx="300" cy="300" r="250" />
        <ellipse cx="300" cy="300" rx="250" ry="96" />
        <ellipse cx="300" cy="300" rx="96" ry="250" />
      </svg>

      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <h1 className="lp-hero-title" id="lp-hero-title">
            <span className="sr-only">Study abroad with a plan built around you.</span>
            <span aria-hidden="true">
              <span className="lp-line">
                <span style={{ animationDelay: "80ms" }}>Study in</span>
              </span>
              <span className="lp-line">
                <span className="lp-accent" style={{ animationDelay: "170ms" }}>
                  <RotatingWord words={words} names={countries.map((country) => country.name)} />
                </span>
              </span>
              <span className="lp-line">
                <span style={{ animationDelay: "260ms" }}>Planned around you.</span>
              </span>
            </span>
          </h1>
          <p className="lp-hero-lede lp-enter" style={{ animationDelay: "360ms" }}>
            Free study abroad counselling in Navi Mumbai. Talk to an Eduvert counsellor about the right country, course
            and university for your profile, then get help with applications, funding and visa preparation.
          </p>
          <div className="lp-hero-actions lp-enter" style={{ animationDelay: "460ms" }}>
            <CtaLink className="lp-btn lp-btn-light lp-btn-lg" from="hero">
              Get Free Counselling <Arrow />
            </CtaLink>
            <a
              className="lp-quick lp-quick-wa"
              href={landingWhatsappHref}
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
          {proof ? (
            <>
              <ul className="lp-hero-notes lp-enter" style={{ animationDelay: "510ms" }}>
                <li>
                  <Icon name="users" /> Students and parents welcome
                </li>
                <li>
                  <Icon name="check" /> Free, one to one, no obligation
                </li>
              </ul>
              <HeroStory />
            </>
          ) : null}
          <div className="lp-hero-foot lp-enter" style={{ animationDelay: "560ms" }}>
            <p className="lp-mini" id="lp-hero-dest">
              Counselling for
            </p>
            <DestinationChips names={countries.map((country) => country.name)} labelledBy="lp-hero-dest" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * A real review, quoted word for word, on the hero photo. Set in lib/landing-plan.ts; on the
 * development server an empty slot shows as a marked placeholder instead.
 */
function HeroStory() {
  if (heroStory) {
    const { quote, name, source, rating } = heroStory;
    return (
      <figure className="lp-hero-story lp-enter" style={{ animationDelay: "620ms" }}>
        <span className="lp-hero-story-mark" aria-hidden="true">
          {name.charAt(0)}
        </span>
        <div>
          {rating ? (
            <span className="lp-hero-story-stars" role="img" aria-label={`Rated ${rating} out of 5`}>
              {"★".repeat(rating)}
            </span>
          ) : null}
          <blockquote>
            <p>“{quote}”</p>
          </blockquote>
          <figcaption>
            <strong>{name}</strong> · {source}
          </figcaption>
        </div>
      </figure>
    );
  }
  if (!showPending) return null;
  return (
    <figure className="lp-hero-story lp-enter" style={{ animationDelay: "620ms" }} aria-hidden="true">
      <span className="lp-hero-story-mark">S</span>
      <div>
        <blockquote>
          <p>
            <Pending>“A short review, quoted word for word”</Pending>
          </p>
        </blockquote>
        <figcaption>
          <Pending>[Reviewer name]</Pending> · <Pending>Google review</Pending>
        </figcaption>
      </div>
    </figure>
  );
}
