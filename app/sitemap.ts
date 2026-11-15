import type { MetadataRoute } from "next";
import { getBlogSummaries } from "@/lib/blog/articles";
import { exams } from "@/lib/exams";
import { countries } from "@/lib/countries";
import { siteOrigin } from "@/lib/site-url";

const paths = [
  "/",
  "/study-abroad",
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

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const urlFor = (path: string) => (origin ? `${origin}${path}` : path);
  const pages = paths.map((path) => ({
    url: urlFor(path),
    lastModified: new Date("2026-11-12"),
  }));
  const posts = getBlogSummaries();
  const latest = posts.reduce((max, post) => Math.max(max, Date.parse(post.modifiedIso)), 0);
  return [
    ...pages,
    {
      url: urlFor("/blogs"),
      lastModified: new Date(latest || "2026-11-12"),
    },
    ...posts.map((post) => ({
      url: urlFor(`/blogs/${post.slug}`),
      lastModified: new Date(post.modifiedIso),
    })),
  ];
}
