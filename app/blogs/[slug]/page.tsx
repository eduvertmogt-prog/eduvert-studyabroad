import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/blog/article-view";
import { getBlogArticle, getBlogSummaries } from "@/lib/blog/articles";
import { siteOrigin } from "@/lib/site-url";
import { postFromDoc } from "@/ve/core/post";
import { docForKey, pageKey, seoOverrides } from "@/ve/core/server";
import { VeStyles } from "@/ve/core/styles";
import { PostArticle } from "@/ve/post-article";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const key = (slug: string) => pageKey(`/blogs/${slug}`);

function publicUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const origin = siteOrigin() ?? "https://www.eduvert.co";
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${normalised}`;
}

function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function generateStaticParams() {
  return getBlogSummaries().map((article) => ({ slug: article.slug }));
}

// Posts written in the editor have addresses the coded list doesn't know, so other slugs are allowed (unknown ones get
// "not found" below).

/** What search engines and sharing see for an article: the coded one, or a version published from the editor (its words,
 * with the coded article's photo and dates while it has none of its own), so publishing an edit keeps them all. */
type Facts = { slug: string; title: string; description: string; publishedIso: string; modifiedIso: string; image: { src: string; alt: string; width?: number; height?: number } | null };

function factsFor(slug: string, doc: Parameters<typeof postFromDoc>[0], coded: ReturnType<typeof getBlogArticle> | null): Facts | null {
  if (doc) {
    const post = postFromDoc(doc);
    const fallback = `${post.date}T00:00:00+05:30`;
    const image = post.image ?? (coded?.imageUrl ? { src: coded.imageUrl, alt: coded.imageAlt, width: coded.imageWidth, height: coded.imageHeight } : null);
    return { slug, title: post.title, description: post.summary, publishedIso: coded?.publishedIso ?? fallback, modifiedIso: coded?.modifiedIso ?? fallback, image };
  }
  if (!coded) return null;
  return {
    slug,
    title: coded.title,
    description: coded.excerpt,
    publishedIso: coded.publishedIso,
    modifiedIso: coded.modifiedIso,
    image: coded.imageUrl ? { src: coded.imageUrl, alt: coded.imageAlt, width: coded.imageWidth, height: coded.imageHeight } : null,
  };
}

function structuredData(f: Facts) {
  const pageUrl = publicUrl(`/blogs/${f.slug}`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: publicUrl("/") },
      { "@type": "ListItem", position: 2, name: "Blogs", item: publicUrl("/blogs") },
      { "@type": "ListItem", position: 3, name: f.title, item: pageUrl },
    ],
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: f.title,
    description: f.description,
    datePublished: f.publishedIso,
    dateModified: f.modifiedIso,
    image: f.image ? publicUrl(f.image.src) : undefined,
    author: { "@type": "Organization", name: "Eduvert" },
    publisher: { "@type": "Organization", name: "Eduvert" },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  };
  return jsonLd([breadcrumb, schema]);
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { doc } = await docForKey(key(slug), await searchParams);
  const f = factsFor(slug, doc, getBlogArticle(slug) ?? null);
  if (!f) return {};
  const path = `/blogs/${slug}`;
  const title = `${f.title} | Eduvert`;
  const base: Metadata = {
    title,
    description: f.description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description: f.description,
      url: path,
      type: "article",
      publishedTime: f.publishedIso,
      modifiedTime: f.modifiedIso,
      images: f.image ? [{ url: publicUrl(f.image.src), alt: f.image.alt, width: f.image.width, height: f.image.height }] : undefined,
    },
  };
  // Search and sharing fields staff set in the editor win, without dropping the rest of the sharing card.
  const over = seoOverrides(doc);
  return { ...base, ...over, openGraph: { ...base.openGraph, ...(over.openGraph ?? {}) } };
}

export default async function BlogArticlePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  // A version published from the editor wins (one KV read); staff in the editor see the draft.
  const { doc, mode } = await docForKey(key(slug), await searchParams);
  const coded = getBlogArticle(slug) ?? null;
  const f = factsFor(slug, doc, coded);
  if (doc !== null || (mode === "check-base" && !coded)) {
    return (
      <>
        {f && mode === "live" ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(f) }} /> : null}
        <VeStyles doc={doc} editing={mode !== "live"} mode={mode} />
        <PostArticle doc={doc} coded={coded} editing={mode === "edit"} />
      </>
    );
  }
  if (!coded || !f) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(f) }} />
      <ArticleView article={coded} />
    </>
  );
}
