import type { Metadata } from "next";
import { Concerns } from "../../components/landing/concerns";
import { BookingBand } from "../../components/landing/book";
import { BudgetFinder } from "../../components/landing/budget";
import { DestinationTiles } from "../../components/landing/countries";
import { CtaBand } from "../../components/landing/cta-band";
import { LandingDock } from "../../components/landing/dock";
import { LandingFaq } from "../../components/landing/faq";
import { FinalCta } from "../../components/landing/final-cta";
import { LandingFooter } from "../../components/landing/footer";
import { LandingHeader } from "../../components/landing/header";
import { LandingHero } from "../../components/landing/hero";
import { LandingMotion } from "../../components/landing/motion";
import { TestimonialSpotlight } from "../../components/landing/testimonials";
import { VideoVoices } from "../../components/landing/video-voices";
import { TrustStrip } from "../../components/landing/trust-strip";
import { landingCountries, landingFaqs, landingTestimonials, landingVideos } from "../../lib/landing";
import "../studyabroad.css";

export const metadata: Metadata = {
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
 * Order follows the visitor's questions: what is this (photo hero), can I trust it (proof),
 * how does it work and how do I start (steps beside the form), does it cover my country,
 * can I afford it, what about my worry, then answers and a last prompt.
 * A CTA is never more than a scroll away.
 */
export default function StudyAbroadLandingPage() {
  return (
    <div className="lp">
      <LandingHeader />
      <main id="content">
        <LandingHero countries={landingCountries} />
        <TrustStrip />
        <BookingBand />
        <DestinationTiles countries={landingCountries} />
        <BudgetFinder countries={landingCountries} />
        <Concerns />
        <VideoVoices videos={landingVideos} />
        <TestimonialSpotlight items={landingTestimonials} />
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
