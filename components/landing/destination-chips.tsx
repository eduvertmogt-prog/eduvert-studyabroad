"use client";

import { useEffect, useState } from "react";
import { chooseDestination, destinationSyncEvent, track } from "../../lib/landing-actions";
import { Icon } from "./bits";

/** One-tap destination picks. Each shows a plus until it is in the enquiry, then a tick. */
export function DestinationChips({ names, labelledBy }: { names: string[]; labelledBy: string }) {
  const [selected, setSelected] = useState("");

  useEffect(() => {
    const onSync = (event: Event) => setSelected((event as CustomEvent<string>).detail ?? "");
    window.addEventListener(destinationSyncEvent, onSync);
    return () => window.removeEventListener(destinationSyncEvent, onSync);
  }, []);

  return (
    <ul className="lp-chips" aria-labelledby={labelledBy}>
      {names.map((name) => {
        const picked = selected === name;
        return (
          <li key={name}>
            <button
              type="button"
              className={picked ? "is-picked" : undefined}
              aria-pressed={picked}
              onClick={() => {
                track("lp_destination_pick", { destination: name, from: "chips" });
                chooseDestination(name);
              }}
            >
              <Icon name={picked ? "check" : "plus"} className="lp-chip-icon" />
              {name}
              <span className="sr-only">{picked ? ", in your enquiry" : ", add to your enquiry"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
