/** This site's public address, used when NEXT_PUBLIC_SITE_URL isn't set at build time (sitemap, robots, canonical links). */
export const PRODUCTION_ORIGIN = "https://www.eduvertoverseas.com";

export function siteOrigin(): string | undefined {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || PRODUCTION_ORIGIN).replace(/\/$/, "");
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

/**
 * The page's canonical link: its full address on www.eduvertoverseas.com, without the query, so an ad link's
 * ?utm_… or ?country= never counts as a separate page in search.
 */
export function canonical(path: string): { alternates: { canonical: string } } {
  return { alternates: { canonical: absoluteUrl(path) } };
}

export function absoluteUrl(path: string) {
  const origin = siteOrigin();
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return origin ? `${origin}${normalised}` : normalised;
}
