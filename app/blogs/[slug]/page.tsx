import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/blog/article-view";
import { getBlogArticle, getBlogSummaries } from "@/lib/blog/articles";
import { siteOrigin } from "@/lib/site-url";

type PageProps = {
  params: Promise<{ slug: string }>;
};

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

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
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

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getBlogArticle(slug);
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
