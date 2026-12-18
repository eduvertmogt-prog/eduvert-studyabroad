import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-url";

/**
 * robots.txt: every page may be crawled except the site's own machinery (the form and editor APIs, and the
 * staff-only editor pages). Pages that must stay out of search but can be crawled, such as the enquiry
 * thank-you page, say noindex themselves instead, so search engines can read that.
 */
export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/edit", "/site-header-footer"] },
    ...(origin ? { sitemap: `${origin}/sitemap.xml`, host: origin } : {}),
  };
}
