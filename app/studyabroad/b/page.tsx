import type { Metadata } from "next";
import { landingPath } from "../../../lib/landing-route";
import { absoluteUrl } from "../../../lib/site-url";
import { vePage } from "../../../ve/core/page";
import { docForPage, seoOverrides } from "../../../ve/core/server";
import { Concerns } from "../../../components/landing/concerns";
import { BookingBand } from "../../../components/landing/book";
import { BudgetFinder } from "../../../components/landing/budget";
import { DestinationTiles } from "../../../components/landing/countries";
import { CtaBand } from "../../../components/landing/cta-band";
import { LandingDock } from "../../../components/landing/dock";
import { LandingFaq } from "../../../components/landing/faq";
import { FinalCta } from "../../../components/landing/final-cta";
import { LandingFooter } from "../../../components/landing/footer";
import { LandingHeader } from "../../../components/landing/header";
import { LandingHero } from "../../../components/landing/hero";
import { LandingMotion } from "../../../components/landing/motion";
import { TestimonialSpotlight } from "../../../components/landing/testimonials";
import { VideoVoices } from "../../../components/landing/video-voices";
import { TrustStrip } from "../../../components/landing/trust-strip";
import { landingCountries, landingFaqsClassic, landingTestimonials, landingVideos } from "../../../lib/landing";
import "../../studyabroad.css";

/**
 * The B side of the landing page A/B test: /studyabroad as it was before the "Variation 2" changes.
 *
 * Plain words: the same page, form and copy as /studyabroad (A), but with the earlier layout. It leaves out what
 * Variation 2 added: the review and welcome lines in the hero, the university strip, the free session plan, career
 * paths, the intake timeline, scholarships and loans, the documents checklist, the parents' section and the phone bar;
 * and it shows every FAQ, in the earlier order. Changes made before Variation 2 (the hero photo, the destination tiles,
 * the budget guide) and the two-step lead form are on both pages, so only Variation 2 is being compared.
 *
 * It uses /studyabroad's edits from the visual editor, so a copy change there shows on both pages. Its canonical link
 * points to /studyabroad, which keeps search engines on A. Enquiries from here reach the CRM with page_url
 * /studyabroad/b, and Google Analytics records the page address with every event, so the two can be compared.
 */
const metadata: Metadata = {
  title: "Free Study Abroad Counselling | Eduvert, Navi Mumbai",
  description:
    "Book free one-to-one study abroad counselling with Eduvert for the UK, USA, Canada, Australia, Ireland, France, or New Zealand. University shortlisting, applications, financing guidance, and visa preparation.",
  alternates: { canonical: absoluteUrl(landingPath) },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: landingFaqsClassic.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

function StudyAbroadLandingPageB() {
  return (
    <div className="lp lp-classic">
      <LandingHeader />
      <main id="content">
        <LandingHero countries={landingCountries} proof={false} />
        <TrustStrip />
        <BookingBand />
        <DestinationTiles countries={landingCountries} />
        <BudgetFinder countries={landingCountries} />
        <Concerns />
        <VideoVoices videos={landingVideos} />
        <TestimonialSpotlight items={landingTestimonials} />
        <CtaBand />
        <LandingFaq faqs={landingFaqsClassic} classic />
        <FinalCta />
      </main>
      <LandingFooter />
      <LandingDock bar={false} />
      <LandingMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
    </div>
  );
}

/** Search and sharing fields staff set in the editor for /studyabroad, over the coded ones; the canonical stays on A. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(landingPath, await searchParams);
  return { ...metadata, ...seoOverrides(doc), alternates: metadata.alternates };
}

// /studyabroad's published edits, so both sides of the test show the same copy.
const EditablePage = vePage({ path: landingPath }, StudyAbroadLandingPageB);

// Declared in this file (not only re-exported) so the build attaches this page's own stylesheet to it.
export default async function Route(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return EditablePage(props);
}
