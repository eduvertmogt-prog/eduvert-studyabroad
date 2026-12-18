import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { canonical } from "@/lib/site-url"
import { docForKey, pageKey, seoMetadata } from "@/ve/core/server"
import { VeStyles } from "@/ve/core/styles"
import { LibrarySections } from "@/ve/library-sections"

/**
 * Pages staff build from the section library (/p/<slug>). Visitors see a page only once it is published; until then
 * (or after it is unpublished) the address is a normal "not found". The site header and footer come from the layout.
 */
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const { doc } = await docForKey(pageKey(`/p/${slug}`), await searchParams)
  if (!doc) return { title: "Page not found · Eduvert Study Abroad" }
  const title = doc.elements[`${doc.sections?.[0]?.id}.title`]?.text
  return { ...seoMetadata(doc, { title: `${title ?? "Eduvert Study Abroad"} · Eduvert Study Abroad` }), ...canonical(`/p/${slug}`) }
}

export default async function BuiltPage({ params, searchParams }: Props) {
  const { slug } = await params
  if (!/^[a-z0-9]+(?:-[a-z0-9]+){0,8}$/.test(slug)) notFound()
  const { doc, mode } = await docForKey(pageKey(`/p/${slug}`), await searchParams)
  if (!doc) notFound()
  return (
    <main id="content">
      <VeStyles doc={doc} editing={mode !== "live"} mode={mode} />
      <LibrarySections doc={doc} sections={doc.sections ?? []} />
    </main>
  )
}
