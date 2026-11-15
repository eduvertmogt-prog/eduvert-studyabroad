import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const root = dirname(fileURLToPath(import.meta.url));
const blogIndex = JSON.parse(readFileSync(join(root, "exports/study-abroad/index.json"), "utf8")) as {
  articles: { slug: string }[];
};

const reserved = new Set([
  "about",
  "contact",
  "exams",
  "blogs",
  "study-abroad",
  "privacy-policy",
  "terms-and-conditions",
  "cancellation-policy",
  "return-refund-policy",
  "api",
]);

const nextConfig: NextConfig = {
  async redirects() {
    return blogIndex.articles
      .filter((article) => article.slug && !reserved.has(article.slug) && !article.slug.startsWith("study-in-"))
      .map((article) => ({
        source: `/${article.slug}`,
        destination: `/blogs/${article.slug}`,
        permanent: true,
      }));
  },
};

export default nextConfig;
