import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { PolicyPage } from "../../components/policy-page";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

const metadata: Metadata = {
  title: "Cancellation Policy | Eduvert Study Abroad",
  description: "How to cancel a study abroad counselling enquiry with Eduvert.",
};

function CancellationPage() {
  return (
    <PolicyPage
      eyebrow="Cancellation"
      title="Stopping an enquiry."
      lede="You can stop a counselling conversation by writing to communication@eduvert.co or calling +91-9619678085."
      sourceHref="https://www.eduvert.co/cancellation-policy/"
      sourceLabel="eduvert.co/cancellation-policy"
    >
      <p>
        If a fee has been agreed for a counselling service, the cancellation terms on Eduvert’s published policy, and
        anything written in that agreement, decide what is refundable.
      </p>
      <p>
        University application fees, visa fees, and test fees are charged by those organisations. Eduvert cannot cancel
        them on your behalf unless the university or authority allows it.
      </p>
    </PolicyPage>
  );
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/cancellation-policy", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/cancellation-policy") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/cancellation-policy" }, CancellationPage);
