"use client";

import { useEffect, useRef, useState } from "react";
import { countries } from "../../lib/countries";
import {
  countryFromUrl,
  destinationEvent,
  destinationSyncEvent,
  pickedEvent,
  setLandingDestinations,
  topicEvent,
} from "../../lib/landing-actions";
import type { Answers } from "../lead-form/lead-form";
import { LeadFormInline } from "../lead-form/site-lead-form";

const names = countries.map((c) => c.name);
const slugOf = (name: string) => countries.find((c) => c.name === name)?.slug;
const nameOf = (slug: string) => countries.find((c) => c.slug === slug)?.name;

/**
 * The /studyabroad landing page form: the two-step lead form (components/lead-form), kept in
 * step with the rest of the page.
 *
 * Plain words: picking a country on a tile, chip or the budget guide ticks it in the form (the
 * form allows several countries); if the form is off screen, the bottom bar confirms the pick.
 * An ad link like /studyabroad?country=canada ticks Canada from the start. The tiles show the
 * last country picked, and the page's buttons open the pop-up with the same countries ticked. A question asked through
 * the budget guide ("Plan around ₹X") goes with the enquiry to the CRM.
 */
export function LandingLeadForm() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<Answers | undefined>(undefined);
  const [note, setNote] = useState("");
  const shownRef = useRef("");

  function sync(slugs: string[]) {
    setLandingDestinations(slugs);
    const shown = slugs.includes(slugOf(shownRef.current) ?? "") ? shownRef.current : nameOf(slugs[slugs.length - 1] ?? "") ?? "";
    shownRef.current = shown;
    window.dispatchEvent(new CustomEvent<string>(destinationSyncEvent, { detail: shown }));
  }

  useEffect(() => {
    let current: string[] = [];
    const fromUrl = countryFromUrl(names);
    const first = fromUrl ? slugOf(fromUrl) : undefined;
    if (first) {
      current = [first];
      shownRef.current = fromUrl ?? "";
      setPreset({ destinations: current });
      sync(current);
    }

    function inView() {
      const box = rootRef.current?.getBoundingClientRect();
      return Boolean(box && box.top < window.innerHeight * 0.75 && box.bottom > window.innerHeight * 0.25);
    }

    function onChoose(event: Event) {
      const chosen = (event as CustomEvent<string>).detail;
      const slug = chosen ? slugOf(chosen) : "not-sure";
      if (!slug) return;
      current = slug === "not-sure" ? ["not-sure"] : [...current.filter((s) => s !== "not-sure" && s !== slug), slug];
      shownRef.current = chosen;
      setPreset({ destinations: current });
      sync(current);
      if (!inView()) {
        window.dispatchEvent(new CustomEvent<string>(pickedEvent, { detail: chosen ? `${chosen} added to your enquiry` : "Destination left open for now" }));
      }
    }
    const onTopic = (event: Event) => setNote((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationEvent, onChoose);
    window.addEventListener(topicEvent, onTopic);
    return () => {
      window.removeEventListener(destinationEvent, onChoose);
      window.removeEventListener(topicEvent, onTopic);
    };
  }, []);

  return (
    <div className="lp-form" ref={rootRef}>
      <LeadFormInline preset={preset} note={note} onAnswers={(answers) => sync(answers.destinations ?? [])} />
    </div>
  );
}
