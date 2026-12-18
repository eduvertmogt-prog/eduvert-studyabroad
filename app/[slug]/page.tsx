import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CountryView } from "@/components/country-view";
import { countries, getCountryByPath } from "@/lib/countries";
import { canonical } from "@/lib/site-url";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return countries.map((country) => ({ slug: country.path }));
}

export const dynamicParams = false;

async function codedMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const country = getCountryByPath(slug);
  if (!country) return {};
  return {
    title: country.metaTitle,
    description: country.metaDescription,
  };
}

async function Page({ params }: PageProps) {
  const { slug } = await params;
  const country = getCountryByPath(slug);
  if (!country) notFound();
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: country.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.title,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.text,
      },
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }}
      />
      <CountryView country={country} />
    </>
  );
}

/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata(props: PageProps & { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { slug } = await props.params;
  const { doc } = await docForPage(`/${slug}`, await props.searchParams);
  return { ...(await codedMetadata(props)), ...seoOverrides(doc), ...canonical(`/${slug}`) };
}

// Every country page shares one design (template "country"); each page keeps its own words.
export default vePage({ path: (p) => `/${p.slug}`, template: "country" }, Page);
