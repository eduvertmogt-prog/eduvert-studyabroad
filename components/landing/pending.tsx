import type { ReactNode } from "react";

/**
 * True only on the development server. Content that still needs a real record or a
 * business decision shows as a marked placeholder there, so the layout can be reviewed,
 * and is left out of every production build.
 */
export const showPending = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true;

/** A placeholder, highlighted so nobody mistakes it for real content. Renders nothing in production. */
export function Pending({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (!showPending) return null;
  return (
    <mark className={`lp-pending ${className}`} title="Placeholder: needs real, confirmed content before launch">
      {children}
    </mark>
  );
}
