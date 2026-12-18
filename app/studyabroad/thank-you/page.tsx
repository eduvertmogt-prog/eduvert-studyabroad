import type { Metadata } from "next";
import { thankYouPath } from "../../../lib/landing-route";
import { vePage } from "../../../ve/core/page";
import { docForPage, seoOverrides } from "../../../ve/core/server";
import { LandingFooter } from "../../../components/landing/footer";
import { LandingHeader } from "../../../components/landing/header";
import { ThankYouView } from "../../../components/landing/thank-you";
import "../../studyabroad.css";

const metadata: Metadata = {
  title: "Enquiry Received | Eduvert",
  description: "Thank you for contacting Eduvert about studying abroad. Our counselling team will be in touch.",
};

function StudyAbroadThankYouPage() {
  return (
    <div className="lp lp-ty-page">
      <LandingHeader variant="thanks" />
      <main id="content">
        <ThankYouView />
      </main>
      <LandingFooter />
    </div>
  );
}

/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(thankYouPath, await searchParams);
  // Reached only after an enquiry: kept out of search, so a search visit is never counted as a lead.
  return { ...metadata, ...seoOverrides(doc), robots: { index: false, follow: false } };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
const EditablePage = vePage({ path: thankYouPath }, StudyAbroadThankYouPage);

// Declared in this file (not only re-exported) so the build attaches this page's own stylesheet to it.
export default async function Route(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return EditablePage(props);
}
