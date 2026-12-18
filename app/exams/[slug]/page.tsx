import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamView } from "@/components/exams/exam-view";
import { exams, getExam } from "@/lib/exams";
import { canonical } from "@/lib/site-url";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return exams.map((exam) => ({ slug: exam.slug }));
}

export const dynamicParams = false;

async function codedMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) return {};
  const path = `/exams/${exam.slug}`;
  return {
    title: exam.seo.title,
    description: exam.seo.description,
    alternates: { canonical: path },
    openGraph: {
      title: exam.seo.title,
      description: exam.seo.description,
      url: path,
    },
  };
}

async function ExamPage({ params }: PageProps) {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) notFound();
  const path = `/exams/${exam.slug}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Exams", item: "/exams" },
      { "@type": "ListItem", position: 3, name: exam.name, item: path },
    ],
  };
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: exam.headline,
    description: exam.seo.description,
    dateModified: "2026-11-12",
    author: { "@type": "Organization", name: "Eduvert" },
    about: exam.fullName,
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: exam.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumb, article, faq]).replace(/</g, "\\u003c") }} />
      <ExamView exam={exam} />
    </>
  );
}

/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata(props: PageProps & { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { slug } = await props.params;
  const { doc } = await docForPage(`/exams/${slug}`, await props.searchParams);
  return { ...(await codedMetadata(props)), ...seoOverrides(doc), ...canonical(`/exams/${slug}`) };
}

// Every exam page shares one design (template "exam"); each page keeps its own words.
export default vePage({ path: (p) => `/exams/${p.slug}`, template: "exam" }, ExamPage);
