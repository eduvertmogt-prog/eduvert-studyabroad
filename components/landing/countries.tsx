"use client";

import { useEffect, useState } from "react";
import { type LandingCountry, landingCostNote, peoplePhotos } from "../../lib/landing";
import { chooseDestination, destinationSyncEvent, track } from "../../lib/landing-actions";
import { Icon, Picture, rise } from "./bits";

/**
 * A photo tile per destination, in the manner of a travel brochure. Each tile carries the
 * planning figures the country pages already publish, in rupees first with the local
 * currency beside them, and puts the country into the enquiry. The figures are always
 * shown; on phones the tiles become a swipeable row.
 */
export function DestinationTiles({ countries }: { countries: LandingCountry[] }) {
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const onSync = (event: Event) => setSelected((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationSyncEvent, onSync);
    return () => window.removeEventListener(destinationSyncEvent, onSync);
  }, []);

  return (
    <section className="lp-sec lp-dest" id="destinations" aria-labelledby="lp-dest-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head lp-sec-head-center">
          <h2 className="lp-h2 lp-rise" id="lp-dest-title" style={rise(1)}>
            Seven destinations, compared plainly.
          </h2>
          <p className="lp-intro lp-rise" style={rise(2)}>
            Typical yearly costs in rupees, the main intake and the work rights for each country. Tap one to add it to your enquiry.
          </p>
        </div>

        <ul className="lp-tiles">
          {countries.map((country, index) => {
            const picked = selected === country.name;
            const place = country.short.length <= 3 ? `the ${country.short}` : country.short;
            const tuition = country.tuitionLakhs ? `₹${country.tuitionLakhs[0]}–${country.tuitionLakhs[1]} L` : country.tuition;
            const total = country.totalLakhs ? `₹${country.totalLakhs[0]}–${country.totalLakhs[1]} L` : null;
            return (
              <li key={country.slug} className="lp-rise" style={rise(index + 2)}>
                <button
                  type="button"
                  className={`lp-tile${picked ? " is-picked" : ""}`}
                  onClick={() => {
                    track("lp_destination_pick", { destination: country.name, from: "tiles" });
                    chooseDestination(country.name);
                  }}
                  aria-label={`Study in ${place}. Tuition ${tuition} a year (${country.tuition})${total ? `, ${total} with living costs` : ""}. Main intake ${country.intake}. ${country.work.label}: ${country.work.text}. ${picked ? "Selected in your enquiry." : "Add to your enquiry."}`}
                >
                  <Picture photo={{ ...country.photo, alt: "" }} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 78vw" className="lp-tile-photo" />
                  <span className="lp-tile-shade" aria-hidden="true" />
                  {picked ? (
                    <span className="lp-tile-badge" aria-hidden="true">
                      <Icon name="check" /> In your enquiry
                    </span>
                  ) : null}
                  <span className="lp-tile-body" aria-hidden="true">
                    <span className="lp-tile-name">{country.short}</span>
                    <span className="lp-tile-intake">Main intake: {country.intake}</span>
                    <span className="lp-tile-more">
                      <span className="lp-tile-facts">
                        <span>
                          <small>Tuition a year</small>
                          <b>{tuition}</b>
                          <i>{country.tuition}</i>
                        </span>
                        {total ? (
                          <span>
                            <small>With living</small>
                            <b>{total}</b>
                            <i>{country.living} living</i>
                          </span>
                        ) : null}
                        <span className="lp-tile-work">
                          <small>{country.work.label}</small>
                          {country.work.text}
                        </span>
                      </span>
                      <span className="lp-tile-cta">
                        Plan my {country.short} application <span className="lp-arrow">→</span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          <li className="lp-rise" style={rise(countries.length + 2)}>
            <button
              type="button"
              className="lp-tile lp-tile-help"
              onClick={() => {
                track("lp_destination_pick", { destination: "", from: "tiles" });
                chooseDestination("");
              }}
            >
              <Picture photo={{ ...peoplePhotos.departure, alt: "" }} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 78vw" className="lp-tile-photo" />
              <span className="lp-tile-shade" aria-hidden="true" />
              <span className="lp-tile-body">
                <span className="lp-tile-name">Not sure yet?</span>
                <span className="lp-tile-intake">Compare countries with a counsellor</span>
                <span className="lp-tile-more lp-tile-more-on">
                  <span className="lp-tile-cta">
                    Help me choose <span className="lp-arrow" aria-hidden="true">→</span>
                  </span>
                </span>
              </span>
            </button>
          </li>
        </ul>
        <p className="lp-dest-note">{landingCostNote}</p>
      </div>
    </section>
  );
}
