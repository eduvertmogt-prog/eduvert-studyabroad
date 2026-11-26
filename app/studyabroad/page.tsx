import type { Metadata } from "next";
import { CountryDirectory } from "../../components/landing/countries";
import { LandingDock } from "../../components/landing/dock";
import { LandingFaq } from "../../components/landing/faq";
import { FinalCta } from "../../components/landing/final-cta";
import { LandingFooter } from "../../components/landing/footer";
import { LandingHeader } from "../../components/landing/header";
import { LandingHero } from "../../components/landing/hero";
import { LandingMotion } from "../../components/landing/motion";
import { EditorialServices } from "../../components/landing/services";
import { TestimonialSpotlight } from "../../components/landing/testimonials";
import { WhyEduvert } from "../../components/landing/why";
import { landingCountries, landingFaqs, landingServices, landingTestimonials } from "../../lib/landing";
import "../studyabroad.css";

export const metadata: Metadata = {
  title: "Free Study Abroad Counselling | Eduvert",
  description:
    "Talk to Eduvert about studying in the UK, US, Canada, Australia, Ireland, France, or New Zealand. University shortlisting, applications, financing guidance, and visa preparation.",
};

export default function StudyAbroadLandingPage() {
  const sections = ["why", "services", "destinations", landingTestimonials.length > 0 ? "voices" : null, "faq"].filter(
    Boolean,
  );
  const number = (key: string) => String(sections.indexOf(key) + 1).padStart(2, "0");

  return (
    <div className="lp">
      <LandingHeader />
      <main id="content">
        <LandingHero countryNames={landingCountries.map((country) => country.name)} />
        <WhyEduvert index={number("why")} />
        <EditorialServices index={number("services")} services={landingServices} />
        <CountryDirectory index={number("destinations")} countries={landingCountries} />
        <TestimonialSpotlight index={number("voices")} items={landingTestimonials} />
        <LandingFaq index={number("faq")} faqs={landingFaqs} />
        <FinalCta />
      </main>
      <LandingFooter />
      <LandingDock />
      <LandingMotion />
    </div>
  );
}
