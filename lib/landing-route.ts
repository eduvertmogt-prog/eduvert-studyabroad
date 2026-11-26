/**
 * The paid-advertising landing page lives outside the regular site chrome.
 * Kept free of content imports so the root layout can use it cheaply.
 */
export const landingPath = "/studyabroad";
export const thankYouPath = "/studyabroad/thank-you";

export function isLandingPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  return pathname === landingPath || pathname.startsWith(`${landingPath}/`);
}
