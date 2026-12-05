"use client";

import { useEffect, useState } from "react";
import { countryFromUrl } from "../../lib/landing-actions";

/**
 * Cycles through destination names in the hero headline. The headline's accessible
 * name is static text elsewhere, so this is purely visual. It holds still on the
 * first word for reduced motion, and pauses while the tab is hidden.
 * Every word sits in the same grid cell, so the line keeps the width of the longest.
 * When an ad link names a country (`?country=canada`), the word holds on that country,
 * so the headline matches the ad that brought the visitor.
 */
export function RotatingWord({ words, names, interval = 2400 }: { words: string[]; names: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const named = countryFromUrl(names);
    const at = named ? names.indexOf(named) : -1;
    if (at >= 0) {
      setIndex(at);
      return;
    }
    if (words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const startTimer = () => {
      window.clearInterval(timer);
      timer = window.setInterval(() => setIndex((value) => (value + 1) % words.length), interval);
    };
    const onVisibility = () => (document.hidden ? window.clearInterval(timer) : startTimer());
    // Let the headline's entrance finish before the first swap.
    const delay = window.setTimeout(startTimer, 1200);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(delay);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [words.length, interval, names]);

  return (
    <span className="lp-rotate">
      {words.map((word, wordIndex) => (
        <span
          key={word}
          className={`lp-rotate-word${wordIndex === index ? " is-on" : ""}${
            wordIndex === (index - 1 + words.length) % words.length ? " is-out" : ""
          }`}
        >
          {word}.
        </span>
      ))}
    </span>
  );
}
