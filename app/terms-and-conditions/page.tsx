import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { PolicyPage } from "../../components/policy-page";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

const metadata: Metadata = {
  title: "Terms and Conditions | Eduvert Study Abroad",
  description: "The terms that apply when you use Eduvert’s study abroad pages.",
};

function TermsPage() {
  return (
    <PolicyPage
      eyebrow="Terms"
      title="How to read these pages."
      lede="The pages describe Eduvert’s study abroad counselling. They are not an offer of admission from any university."
      sourceHref="https://www.eduvert.co/terms-and-conditions/"
      sourceLabel="eduvert.co/terms-and-conditions"
    >
      <p>
        Tuition bands, living costs, work-hour caps, and visa names are planning guidance. A university offer and the
        immigration website of that country replace them.
      </p>
      <p>
        Scholarships are mentioned only where a university or a public scheme publishes them. Eduvert does not guarantee
        an award, a visa, or a place.
      </p>
      <p>
        Counselling starts when you contact the office and agree the scope with the team. These pages do not, by
        themselves, create a paid engagement.
      </p>
    </PolicyPage>
  );
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/terms-and-conditions", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/terms-and-conditions") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/terms-and-conditions" }, TermsPage);
