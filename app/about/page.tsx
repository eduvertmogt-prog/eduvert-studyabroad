import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { AboutView } from "@/components/about/view";
import "@/app/about.css";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

const metadata: Metadata = {
  title: "About Eduvert Study Abroad",
  description:
    "Eduvert is a study-abroad counselling office in Seawoods, Navi Mumbai. Country choice, applications, scholarships, and visa preparation.",
};

function AboutPage() {
  return <AboutView />;
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/about", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/about") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
const EditablePage = vePage({ path: "/about" }, AboutPage);

// Declared in this file (not only re-exported) so the build attaches this page's own stylesheet to it.
export default async function Route(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return EditablePage(props);
}
