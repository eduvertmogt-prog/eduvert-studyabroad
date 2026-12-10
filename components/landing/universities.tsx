"use client";

import { type CSSProperties, useState } from "react";
import { type TopUniversity, topUniversities } from "../../lib/landing-plan";
import { rise } from "./bits";

/**
 * Logos differ wildly in shape, from a long one-line wordmark to a square crest. Giving each the
 * same area, rather than the same height, makes them look equally weighted; tall ones are capped.
 */
const logoArea = 7400;
const logoMaxHeight = 62;

function logoBox(university: TopUniversity) {
  const [w, h] = university.size;
  const ratio = w / h;
  const height = Math.min(logoMaxHeight, Math.sqrt(logoArea / ratio));
  return { width: Math.round(height * ratio), height: Math.round(height) };
}

/**
 * A slow, endless strip of well-known universities across Eduvert's destination countries.
 * The list is read once by screen readers; the second copy that makes the loop seamless is
 * hidden from them. It can be paused, stops while hovered, and stands still as a wrapped
 * list for visitors who ask for reduced motion.
 */
export function UniversityStrip() {
  const [paused, setPaused] = useState(false);
  if (topUniversities.length === 0) return null;

  const items = (hidden: boolean) =>
    topUniversities.map((university) => {
      const box = logoBox(university);
      return (
        <li key={`${hidden ? "copy-" : ""}${university.name}`}>
          <span className="lp-unis-logo">
            <img
              src={`/studyabroad/universities/${university.logo}.webp`}
              alt={hidden ? "" : university.name}
              width={box.width}
              height={box.height}
              style={{ "--w": box.width, "--h": box.height } as CSSProperties}
              loading="lazy"
              decoding="async"
            />
          </span>
          <span className="lp-unis-country">{university.country}</span>
        </li>
      );
    });

  return (
    <section className="lp-unis" aria-labelledby="lp-unis-title" data-reveal>
      <div className="lp-wrap lp-unis-head">
        <h2 className="lp-unis-title lp-rise" id="lp-unis-title" style={rise(1)}>
          Aim for the world’s top universities
        </h2>
        <button
          type="button"
          className="lp-unis-toggle lp-rise"
          style={rise(2)}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? "Play" : "Pause"}
          <span className="sr-only"> the moving list of universities</span>
        </button>
      </div>

      <div className="lp-unis-viewport lp-rise" style={rise(3)}>
        <div
          className="lp-unis-track"
          style={{ "--lp-unis-count": topUniversities.length } as CSSProperties}
          data-paused={paused || undefined}
        >
          <ul className="lp-unis-list">{items(false)}</ul>
          <ul className="lp-unis-list lp-unis-copy" aria-hidden="true">
            {items(true)}
          </ul>
        </div>
      </div>

      <p className="lp-wrap lp-unis-note lp-rise" style={rise(4)}>
        A few of the leading universities in the seven countries we guide students to. Logos belong to their universities
        and are shown to identify them; every admission decision rests with the university.
      </p>
    </section>
  );
}
