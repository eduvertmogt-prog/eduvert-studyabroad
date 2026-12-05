import { trustPoints } from "../../lib/landing";
import { Icon, rise } from "./bits";

/**
 * Four plain proof points on a bar that overlaps the hero's lower edge and carries the eye
 * into the booking card. No counts, ratings, or partner claims.
 */
export function TrustStrip() {
  return (
    <section className="lp-trust" aria-label="Why students talk to Eduvert" data-reveal>
      <div className="lp-wrap">
        <ul className="lp-trust-list">
          {trustPoints.map((point, index) => (
            <li key={point.title} className="lp-rise" style={rise(index)}>
              <span className="lp-trust-icon">
                <Icon name={point.icon} />
              </span>
              <span>
                <strong>{point.title}</strong>
                <span>{point.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
