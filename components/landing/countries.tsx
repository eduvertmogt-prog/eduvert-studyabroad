"use client";

import { useEffect, useState } from "react";
import type { LandingPhoto } from "../../lib/landing";
import { chooseDestination, destinationSyncEvent } from "../../lib/landing-actions";
import { Picture, SectionLabel, rise } from "./bits";

type Country = { slug: string; name: string; intake: string; photo: LandingPhoto };

export function CountryDirectory({ index, countries }: { index: string; countries: Country[] }) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const onSync = (event: Event) => setSelected((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationSyncEvent, onSync);
    return () => window.removeEventListener(destinationSyncEvent, onSync);
  }, []);

  const current = countries[active] ?? countries[0];

  return (
    <section className="lp-sec lp-dest" aria-labelledby="lp-dest-title" data-reveal>
      <div className="lp-wrap">
        <div className="lp-sec-head">
          <div>
            <SectionLabel index={index}>Destinations</SectionLabel>
            <h2 className="lp-h2 lp-rise" id="lp-dest-title" style={rise(1)}>
              Seven countries. <br className="lp-br" />
              <span className="lp-accent">Start with one.</span>
            </h2>
          </div>
          <p className="lp-intro lp-sec-aside lp-rise" style={rise(2)}>
            Choose a destination and it goes straight into your enquiry, so the conversation starts with the country you
            have in mind. Not sure yet? Leave it open and decide with a counsellor.
          </p>
        </div>

        <div className="lp-dest-grid">
          <ol className="lp-dest-list">
            {countries.map((country, countryIndex) => {
              const isActive = countryIndex === active;
              const isSelected = selected === country.name;
              return (
                <li key={country.slug} className="lp-rise" style={rise(countryIndex + 2)}>
                  <button
                    type="button"
                    className={`lp-dest-btn${isActive ? " is-active" : ""}${isSelected ? " is-selected" : ""}`}
                    onMouseEnter={() => setActive(countryIndex)}
                    onFocus={() => setActive(countryIndex)}
                    onClick={() => {
                      setActive(countryIndex);
                      chooseDestination(country.name);
                    }}
                    aria-describedby={isSelected ? "lp-dest-selected" : undefined}
                  >
                    <span className="lp-dest-num">{String(countryIndex + 1).padStart(2, "0")}</span>
                    <span className="lp-dest-thumb" aria-hidden="true">
                      <Picture photo={{ ...country.photo, alt: "" }} sizes="6rem" />
                    </span>
                    <span className="lp-dest-name">{country.name}</span>
                    <span className="lp-dest-cue" aria-hidden="true">
                      {isSelected ? "Selected" : "Add to enquiry"}
                      <span className="lp-dest-cue-mark">{isSelected ? "✓" : "↗"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lp-dest-stage" aria-hidden="true">
            <div className="lp-dest-frame lp-mask">
              {countries.map((country, countryIndex) => (
                <Picture
                  key={country.slug}
                  photo={country.photo}
                  sizes="38vw"
                  className={`lp-dest-photo${countryIndex === active ? " is-on" : ""}`}
                />
              ))}
            </div>
            <div className="lp-dest-caption">
              <span className="lp-dest-caption-name">{current.name}</span>
              {current.intake ? <span>Main intake: {current.intake}</span> : null}
            </div>
          </div>
        </div>
        <p id="lp-dest-selected" className="sr-only">
          Selected in your enquiry
        </p>
      </div>
    </section>
  );
}
