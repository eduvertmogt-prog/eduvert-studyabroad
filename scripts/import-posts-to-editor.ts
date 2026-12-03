/**
 * Imports the journal articles into the visual editor as posts (drafts: visitors keep seeing the coded article until a
 * post is edited and published). The body is read from the site's own rendered article, after the site has mapped old
 * WordPress links to their new addresses, and converted to post blocks (no HTML is kept). Runs through the editor's own
 * API as a signed-in editor; posts already in the editor are skipped, so it can be run again safely.
 *
 *   VE_EMAIL=… VE_PASSWORD=… node --import ./tests/register.mjs scripts/import-posts-to-editor.ts [http://localhost:5184]
 */
import { readdirSync, readFileSync } from "node:fs"
import { postToDoc } from "@/ve/core/post"
import { decodeEntities, editorClient, htmlToBlocks, innerHtmlByClass } from "@/ve/core/post-import"

const base = process.argv[2] ?? "http://localhost:5184"
const email = process.env.VE_EMAIL ?? ""
const password = process.env.VE_PASSWORD ?? ""
if (!email || !password) throw new Error("Set VE_EMAIL and VE_PASSWORD (an editor account with the 'pages' permission).")

type Raw = { title: string; slug: string; publicationDate: string; category?: string; excerpt?: string }
const dir = new URL("../exports/study-abroad/articles/", import.meta.url)
const raws = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")) as Raw)

const client = await editorClient(base, email, password)
const existing = await client.existing()
let made = 0
let skipped = 0
const failed: string[] = []
for (const raw of raws) {
  if (existing.has(`page:/blogs/${raw.slug}`)) {
    skipped++
    continue
  }
  const page = await fetch(`${base}/blogs/${raw.slug}`)
  if (!page.ok) {
    failed.push(`${raw.slug}: the article page answered ${page.status}`)
    continue
  }
  const html = await page.text()
  const body = innerHtmlByClass(html, "article-body")
  if (!body) {
    failed.push(`${raw.slug}: no article body found`)
    continue
  }
  const summary = decodeEntities(innerHtmlByClass(html, "article-excerpt")?.replace(/<[^>]+>/g, "") ?? raw.excerpt ?? "").trim()
  const category = decodeEntities(raw.category ?? "Study abroad").trim()
  const title = decodeEntities(raw.title).trim()
  const doc = postToDoc({ title, summary: summary.slice(0, 320), category: category.slice(0, 40), date: raw.publicationDate.slice(0, 10), image: null, blocks: htmlToBlocks(body) })
  const r = await client.createPost(title, raw.slug, doc)
  if (r.status === 200) made++
  else failed.push(`${raw.slug}: ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`)
}
console.log(`Imported ${made}, already there ${skipped}, failed ${failed.length}.`)
for (const f of failed) console.log("  ", f)
