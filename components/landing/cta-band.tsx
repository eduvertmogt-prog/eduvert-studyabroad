import { peoplePhotos } from "../../lib/landing";
import { contact } from "../../lib/site";
import { Arrow, Icon, Picture, rise } from "./bits";
import { CtaLink } from "./cta-link";

/** A mid-page prompt with a photograph, so nobody has to scroll back to the top to act. */
export function CtaBand() {
  return (
    <section className="lp-band" aria-labelledby="lp-band-title" data-reveal>
      <div className="lp-wrap lp-band-in">
        <div className="lp-band-copy lp-rise">
          <h2 className="lp-band-title" id="lp-band-title">
            Not sure where to start?
          </h2>
          <p>A free one-to-one conversation is the quickest way to a plan that fits your profile.</p>
          <div className="lp-band-actions">
            <CtaLink className="lp-btn lp-btn-light" from="band">
              Get Free Counselling <Arrow />
            </CtaLink>
            <a className="lp-band-call" href={contact.phoneHref} data-track="lp_call" data-from="band">
              <Icon name="phone" />
              {contact.phoneDisplay}
            </a>
          </div>
        </div>
        <figure className="lp-band-photo lp-mask" style={rise(1)}>
          <Picture photo={peoplePhotos.campusWalk} sizes="(min-width: 960px) 40vw, 100vw" />
        </figure>
      </div>
    </section>
  );
}
