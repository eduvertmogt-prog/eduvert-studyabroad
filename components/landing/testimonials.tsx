"use client";

import { useRef, useState } from "react";
import type { LandingTestimonial } from "../../lib/landing";
import { SectionLabel, rise } from "./bits";

/**
 * One verified quote at a time. Every quote is rendered into the same grid cell,
 * so the stage keeps the height of the longest one and never shifts the page.
 */
export function TestimonialSpotlight({ index, items }: { index?: string; items: LandingTestimonial[] }) {
  const [current, setCurrent] = useState(0);
  const touch = useRef<number | null>(null);

  if (items.length === 0) return null;
  const many = items.length > 1;

  function step(direction: -1 | 1) {
    setCurrent((value) => (value + direction + items.length) % items.length);
  }

  return (
    <section className="lp-sec lp-voices" aria-labelledby="lp-voices-title" data-reveal>
      <div className="lp-wrap lp-voices-grid">
        <div>
          <SectionLabel index={index}>Student voices</SectionLabel>
          <h2 className="lp-h2 lp-rise" id="lp-voices-title" style={rise(1)}>
            In their <br className="lp-br" />
            own words.
          </h2>
        </div>

        <div
          className="lp-voices-stage lp-rise"
          style={rise(2)}
          role="group"
          aria-roledescription="carousel"
          aria-label="Student testimonials"
          onTouchStart={(event) => {
            touch.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            const end = event.changedTouches[0]?.clientX;
            if (!many || start === null || end === undefined || Math.abs(end - start) < 48) return;
            step(end < start ? 1 : -1);
          }}
        >
          <span className="lp-voices-mark" aria-hidden="true">
            “
          </span>
          <div className="lp-voices-track" aria-live="polite">
            {items.map((item, itemIndex) => (
              <figure
                key={item.id}
                className={`lp-voice${itemIndex === current ? " is-on" : ""}`}
                aria-hidden={itemIndex !== current}
                role="group"
                aria-roledescription="slide"
                aria-label={`${itemIndex + 1} of ${items.length}`}
              >
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                {item.name || item.detail ? (
                  <figcaption>
                    {item.name ? <span className="lp-voice-name">{item.name}</span> : null}
                    {item.detail ? <span className="lp-voice-detail">{item.detail}</span> : null}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
          {many ? (
            <div className="lp-voices-nav">
              <span className="lp-voices-count" aria-hidden="true">
                {String(current + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <button type="button" className="lp-round" onClick={() => step(-1)} aria-label="Previous testimonial">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" className="lp-round" onClick={() => step(1)} aria-label="Next testimonial">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
