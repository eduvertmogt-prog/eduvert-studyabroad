import type { Metadata } from "next";
import { canonical } from "../../lib/site-url";
import { CareerPaths } from "../../components/landing/careers";
import { ChecklistBand } from "../../components/landing/checklist";
import { landingPath } from "../../lib/landing-route";
import { vePage } from "../../ve/core/page";
import { docForPage, seoOverrides } from "../../ve/core/server";
import { Concerns } from "../../components/landing/concerns";
import { BookingBand } from "../../components/landing/book";
import { BudgetFinder } from "../../components/landing/budget";
import { DestinationTiles } from "../../components/landing/countries";
import { CtaBand } from "../../components/landing/cta-band";
import { LandingDock } from "../../components/landing/dock";
import { LandingFaq } from "../../components/landing/faq";
import { FinalCta } from "../../components/landing/final-cta";
import { FundingRoutes } from "../../components/landing/funding";
import { LandingFooter } from "../../components/landing/footer";
import { LandingHeader } from "../../components/landing/header";
import { LandingHero } from "../../components/landing/hero";
import { IntakeTimeline } from "../../components/landing/intake";
import { LandingMotion } from "../../components/landing/motion";
import { UniversityStrip } from "../../components/landing/universities";
import { ForParents } from "../../components/landing/parents";
import { SessionPlan } from "../../components/landing/session";
import { TestimonialSpotlight } from "../../components/landing/testimonials";
import { VideoVoices } from "../../components/landing/video-voices";
import { TrustStrip } from "../../components/landing/trust-strip";
import { landingCountries, landingFaqs, landingTestimonials, landingVideos } from "../../lib/landing";
import "../studyabroad.css";

const metadata: Metadata = {
  title: "Free Study Abroad Counselling | Eduvert, Navi Mumbai",
  description:
    "Book free one-to-one study abroad counselling with Eduvert for the UK, USA, Canada, Australia, Ireland, France, or New Zealand. University shortlisting, applications, financing guidance, and visa preparation.",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: landingFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

/**
 * Order follows the visitor's questions: what is this, and has anyone like me done it (photo
 * hero with a student's story), how do I start (steps beside the form), can I trust it
 * (student videos, then the top universities students can aim for), what do I get from the free session,
 * where and what could I study, can I afford it and when, how would we pay, what to keep
 * ready, what about my worry, what my parents will ask, then answers and a last prompt.
 * A CTA is never more than a scroll away.
 */
function StudyAbroadLandingPage() {
  return (
    <div className="lp">
      <LandingHeader />
      <main id="content">
        <LandingHero countries={landingCountries} />
        <TrustStrip />
        <BookingBand />
        <VideoVoices videos={landingVideos} />
        <UniversityStrip />
        <SessionPlan />
        <DestinationTiles countries={landingCountries} />
        <CareerPaths />
        <BudgetFinder countries={landingCountries} />
        <IntakeTimeline />
        <FundingRoutes />
        <ChecklistBand />
        <Concerns />
        <TestimonialSpotlight items={landingTestimonials} />
        <ForParents />
        <CtaBand />
        <LandingFaq faqs={landingFaqs} />
        <FinalCta />
      </main>
      <LandingFooter />
      <LandingDock />
      <LandingMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
    </div>
  );
}

/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(landingPath, await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical(landingPath) };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
const EditablePage = vePage({ path: landingPath }, StudyAbroadLandingPage);

// Declared in this file (not only re-exported) so the build attaches this page's own stylesheet to it.
export default async function Route(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return EditablePage(props);
}
