import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { StudyAbroadView } from "../../components/study-abroad/view";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

const metadata: Metadata = {
  title: "Study Abroad Consultants in Navi Mumbai | Overseas Education Consultant for International Colleges",
  description:
    "Our expert overseas education consultants in Navi Mumbai provide personalized support for students seeking to study in top colleges worldwide. Start your study abroad journey today.",
};

function StudyAbroadPage() {
  return (
    <main id="content">
      <StudyAbroadView />
    </main>
  );
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/study-abroad", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/study-abroad") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/study-abroad" }, StudyAbroadPage);
