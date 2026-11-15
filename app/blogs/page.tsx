import type { Metadata } from "next";
import { BlogListing } from "@/components/blog/listing";
import { getBlogSummaries } from "@/lib/blog/articles";

const title = "The Eduvert Journal | Eduvert";
const description =
  "Study abroad insights from Eduvert on destinations, admissions, visas, courses and careers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blogs" },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: "/blogs",
    type: "website",
  },
};

export default function BlogsPage() {
  return <BlogListing posts={getBlogSummaries()} />;
}
