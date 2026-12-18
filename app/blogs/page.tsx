import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { BlogListing } from "@/components/blog/listing";
import { formatBlogDate, getBlogSummaries } from "@/lib/blog/articles";
import type { BlogSummary } from "@/lib/blog/types";
import { vePage } from "@/ve/core/page";
import { docForPage, publishedPosts, seoOverrides, type PostSummary } from "@/ve/core/server";

const title = "The Eduvert Journal | Eduvert";
const description =
  "Study abroad insights from Eduvert on destinations, admissions, visas, courses and careers.";

const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: "/blogs",
    type: "website",
  },
};

/** Coded articles, with posts published from the visual editor: edited ones replace their card's words, new ones are added. */
async function BlogsPage() {
  const editorPosts = await publishedPosts();
  const bySlug = new Map(editorPosts.map((p) => [p.slug, p]));
  const coded = getBlogSummaries();
  const known = new Set(coded.map((c) => c.slug));
  const summary = (p: PostSummary, base?: BlogSummary): BlogSummary => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.summary,
    category: p.category,
    dateLabel: formatBlogDate(p.date),
    publishedIso: base?.publishedIso ?? `${p.date}T00:00:00+05:30`,
    modifiedIso: base?.modifiedIso ?? `${p.date}T00:00:00+05:30`,
    imageUrl: p.image?.src ?? base?.imageUrl ?? null,
    imageAlt: p.image?.alt ?? base?.imageAlt ?? p.title,
    imageWidth: p.image ? 1400 : (base?.imageWidth ?? 1400),
    imageHeight: p.image ? 820 : (base?.imageHeight ?? 820),
    readingTime: base?.readingTime ?? 3,
  });
  const posts = [
    ...editorPosts.filter((p) => !known.has(p.slug)).map((p) => summary(p)),
    ...coded.map((c) => (bySlug.has(c.slug) ? summary(bySlug.get(c.slug)!, c) : c)),
  ];
  return <BlogListing posts={posts} />;
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/blogs", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/blogs") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/blogs" }, BlogsPage);
