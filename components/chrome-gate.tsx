"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isLandingPath } from "../lib/landing-route";

/** Leaves the regular site header, footer, and intro off the advertising landing page and the staff page editor. */
export function ChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (isLandingPath(pathname) || pathname === "/edit" || pathname?.startsWith("/edit/")) return null;
  return children;
}
