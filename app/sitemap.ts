import type { MetadataRoute } from "next";
import { getBlogSummaries } from "@/lib/blog/articles";
import { exams } from "@/lib/exams";
import { countries } from "@/lib/countries";
import { landingPath } from "@/lib/landing-route";
import { siteOrigin } from "@/lib/site-url";

const paths = [
  "/",
  "/study-abroad",
  landingPath,
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cancellation-policy",
  "/return-refund-policy",
  "/exams",
  ...countries.map((country) => `/${country.path}`),
  ...exams.map((exam) => `/exams/${exam.slug}`),
];

/**
 * When the fixed pages above last changed (the move to www.eduvertoverseas.com and the new enquiry form).
 * Update it when their content changes, so search engines know to look again.
 */
const pagesUpdated = new Date("2026-12-18");

/**
 * Every public page, at its www.eduvertoverseas.com address, including the /studyabroad landing page. Left out on
 * purpose: its A/B test copy /studyabroad/b (its canonical points to /studyabroad), the thank-you page, and editor pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const urlFor = (path: string) => (origin ? `${origin}${path}` : path);
  const pages = paths.map((path) => ({
    url: urlFor(path),
    lastModified: pagesUpdated,
  }));
  const posts = getBlogSummaries();
  const latest = posts.reduce((max, post) => Math.max(max, Date.parse(post.modifiedIso)), 0);
  return [
    ...pages,
    {
      url: urlFor("/blogs"),
      lastModified: latest ? new Date(latest) : pagesUpdated,
    },
    ...posts.map((post) => ({
      url: urlFor(`/blogs/${post.slug}`),
      lastModified: new Date(post.modifiedIso),
    })),
  ];
}
