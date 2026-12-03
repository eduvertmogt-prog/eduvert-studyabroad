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
import { docForPage } from "../ve/server";
import { VeStyles } from "../ve/styles";

export const metadata: Metadata = {
  title: "Eduvert Study Abroad",
  description:
    "Your future has no borders. Eduvert helps students in Navi Mumbai choose a country, a university, and the steps that follow.",
};

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Visitors get the published edits (one KV read); signed-in staff opening ?ve=edit get the saved draft.
  const { doc, editing } = await docForPage("/", await searchParams);
  return (
      <main id="content">
        <VeStyles doc={doc} editing={editing} />
        <HeroFlight />
        <ReachBand doc={doc} />

        <WhyBand />

        <DestinationExplorer />

        <JourneyRoadmap />

        <CounsellorDesk />

        <Voices />

        <FaqIndex />

        <PersonalInvitation />
      </main>
  );
}
