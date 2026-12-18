import type { Metadata } from "next";
import { DestinationExplorer } from "../components/destination-explorer";
import { HeroFlight } from "../components/hero-flight";
import { PersonalInvitation } from "../components/personal-invitation";
import { CounsellorDesk } from "../components/counsellor-desk";
import { JourneyRoadmap } from "../components/journey-roadmap";
import { ReachBand } from "../components/reach-band";
import { FaqIndex } from "../components/faq-index";
import { Voices } from "../components/voices";
import { WhyBand } from "../components/why-band";
import { canonical } from "../lib/site-url";
import { vePage } from "../ve/core/page";
import { getVeDoc } from "../ve/core/runtime-server";
import { docForPage, seoMetadata } from "../ve/core/server";
import { LISTS } from "../ve/site";

const FALLBACK = {
  title: "Eduvert Study Abroad",
  description:
    "Your future has no borders. Eduvert helps students in Navi Mumbai choose a country, a university, and the steps that follow.",
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/", await searchParams);
  return { ...seoMetadata(doc, FALLBACK), ...canonical("/") };
}

function Home() {
  const doc = getVeDoc();
  return (
    <main id="content">
      <HeroFlight />
      <ReachBand doc={doc} />

      <WhyBand />

      <DestinationExplorer />

      <JourneyRoadmap />

      <CounsellorDesk />

      <Voices />

      <FaqIndex editable={{ doc, prefix: "home.faq", list: "home.faqs", rule: LISTS.homeFaqs }} />

      <PersonalInvitation />
    </main>
  );
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the saved draft.
export default vePage({ path: "/" }, Home);
