import type { Metadata } from "next";
import { canonical } from "@/lib/site-url";
import { ExamHub } from "@/components/exams/hub-view";
import { vePage } from "@/ve/core/page";
import { docForPage, seoOverrides } from "@/ve/core/server";

const metadata: Metadata = {
  title: "IELTS, TOEFL and PTE | Eduvert",
  description:
    "Compare IELTS, the 2026 TOEFL iBT and PTE Academic: format, scores, validity and India fees where the provider has published them.",
  openGraph: {
    title: "IELTS, TOEFL and PTE | Eduvert",
    description:
      "A plain-language comparison of IELTS, TOEFL iBT and PTE Academic for students planning to study abroad.",
    url: "/exams",
  },
};

function ExamsPage() {
  return <ExamHub />;
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/exams", await searchParams);
  return { ...metadata, ...seoOverrides(doc), ...canonical("/exams") };
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/exams" }, ExamsPage);
