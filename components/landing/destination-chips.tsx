"use client";

import { chooseDestination } from "../../lib/landing-actions";

export function DestinationChips({ names, labelledBy }: { names: string[]; labelledBy: string }) {
  return (
    <ul className="lp-chips" aria-labelledby={labelledBy}>
      {names.map((name) => (
        <li key={name}>
          <button type="button" onClick={() => chooseDestination(name)} aria-label={`Choose ${name} for your enquiry`}>
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}
