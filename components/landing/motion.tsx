"use client";

import { useEffect } from "react";

/**
 * One IntersectionObserver for every `[data-reveal]` section on the landing page.
 *
 * Content is visible in the server HTML. Hiding only starts once this has run
 * (`.lp-live`), and anything already on screen is marked first, so nothing
 * blinks and nothing stays hidden if scripts fail. A section re-arms only when
 * it drops below the viewport, so scrolling back up never hides what is being read.
 */
export function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".lp");
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || !("IntersectionObserver" in window)) {
      for (const item of items) item.classList.add("is-in");
      return;
    }

    const view = window.innerHeight;
    for (const item of items) {
      const box = item.getBoundingClientRect();
      if (box.top < view && box.bottom > 0) item.classList.add("is-in");
    }
    root.classList.add("lp-live");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            const visible = entry.intersectionRect.height;
            if (entry.intersectionRatio >= 0.12 || visible > window.innerHeight * 0.22) node.classList.add("is-in");
          } else if (entry.boundingClientRect.top > 0) {
            node.classList.remove("is-in");
          } else {
            node.classList.add("is-in");
          }
        }
      },
      { threshold: [0, 0.12, 0.24], rootMargin: "0px 0px -6% 0px" },
    );
    for (const item of items) observer.observe(item);

    return () => {
      observer.disconnect();
      root.classList.remove("lp-live");
    };
  }, []);

  return null;
}
