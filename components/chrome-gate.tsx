"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isLandingPath } from "../lib/landing-route";

/**
 * Leaves the regular site header, footer, and intro off the advertising landing page, the staff page editor, and the
 * header and footer preview (which shows the copy being edited itself).
 */
/** The editor's header and footer preview (ve/site.ts SHARED.path); kept literal so this client file stays small. */
const HEADER_FOOTER_PREVIEW = "/site-header-footer";

export function ChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (isLandingPath(pathname) || pathname === "/edit" || pathname?.startsWith("/edit/") || pathname === HEADER_FOOTER_PREVIEW) return null;
  return children;
}
