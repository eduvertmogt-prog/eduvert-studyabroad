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

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { doc } = await docForKey(key(slug), await searchParams);
  if (doc) {
    const post = postFromDoc(doc);
    return { title: `${post.title} | Eduvert`, description: post.summary, alternates: { canonical: `/blogs/${slug}` }, ...seoOverrides(doc) };
  }
  const article = getBlogArticle(slug);
  if (!article) return {};
  const path = `/blogs/${article.slug}`;
  const title = `${article.title} | Eduvert`;
  const image = article.imageUrl ? publicUrl(article.imageUrl) : undefined;
  return {
    title,
    description: article.excerpt,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description: article.excerpt,
      url: path,
      type: "article",
      publishedTime: article.publishedIso,
      modifiedTime: article.modifiedIso,
      images: image
        ? [{ url: image, alt: article.imageAlt, width: article.imageWidth, height: article.imageHeight }]
        : undefined,
    },
  };
}

export default async function BlogArticlePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  // A version published from the editor wins (one KV read); staff in the editor see the draft.
  const { doc, mode } = await docForKey(key(slug), await searchParams);
  const coded = getBlogArticle(slug) ?? null;
  if (doc !== null || (mode === "check-base" && !coded)) {
    return (
      <>
        <VeStyles doc={doc} editing={mode !== "live"} mode={mode} />
        <PostArticle doc={doc} coded={coded} editing={mode === "edit"} />
      </>
    );
  }
  const article = coded;
  if (!article) notFound();
  const path = `/blogs/${article.slug}`;
  const pageUrl = publicUrl(path);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: publicUrl("/") },
      { "@type": "ListItem", position: 2, name: "Blogs", item: publicUrl("/blogs") },
      { "@type": "ListItem", position: 3, name: article.title, item: pageUrl },
    ],
  };
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedIso,
    dateModified: article.modifiedIso,
    image: article.imageUrl ? publicUrl(article.imageUrl) : undefined,
    author: { "@type": "Organization", name: "Eduvert" },
    publisher: { "@type": "Organization", name: "Eduvert" },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([breadcrumb, schema]) }} />
      <ArticleView article={article} />
    </>
  );
}
