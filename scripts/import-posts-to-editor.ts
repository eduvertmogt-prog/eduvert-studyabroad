/**
 * Imports the journal articles into the visual editor as posts (drafts: visitors keep seeing the coded article until a
 * post is edited and published). The body is read from the site's own rendered article, after the site has mapped old
 * WordPress links to their new addresses, and converted to post blocks (no HTML is kept). Posts already in the editor
 * are skipped, so it can be run again safely: nothing is duplicated and a post staff have edited is never overwritten.
 *
 * Production (editors sign in only through the CRM): reads the articles from the live site and writes straight to this
 * site's editor database with the editor's own checks (ve/core/post-import.ts importPostsToDatabase), in one
 * transaction. A dry run unless --write is given.
 *
 *   DATABASE_URL=… VE_IMPORT_AS=<editor email> node --import ./tests/register.mjs scripts/import-posts-to-editor.ts --database [--write] [https://www.eduvertoverseas.com]
 *
 * Local development (password sign-in on): through the editor's API as a signed-in editor.
 *
 *   VE_EMAIL=… VE_PASSWORD=… node --import ./tests/register.mjs scripts/import-posts-to-editor.ts [http://localhost:5184]
 */
import { readdirSync, readFileSync } from "node:fs"
import { postToDoc } from "@/ve/core/post"
import { decodeEntities, editorClient, htmlToBlocks, importPostsToDatabase, innerHtmlByClass, type ImportPost } from "@/ve/core/post-import"
import { SITE_RULES } from "@/ve/site"

const args = process.argv.slice(2)
const database = args.includes("--database")
const base = args.find((a) => !a.startsWith("--")) ?? (database ? "https://www.eduvertoverseas.com" : "http://localhost:5184")

type Raw = { title: string; slug: string; publicationDate: string; category?: string; excerpt?: string }
const dir = new URL("../exports/study-abroad/articles/", import.meta.url)
const raws = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")) as Raw)

const posts: ImportPost[] = []
const failed: string[] = []
for (const raw of raws) {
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
  // The cover photo stays the coded article's (ve/post-article.tsx uses it while the post has none).
  posts.push({ slug: raw.slug, title, doc: postToDoc({ title, summary: summary.slice(0, 320), category: category.slice(0, 40), date: raw.publicationDate.slice(0, 10), image: null, blocks: htmlToBlocks(body) }) })
}
if (failed.length) {
  // Every article must be read before anything is written, so a partial read never becomes a partial import.
  for (const f of failed) console.log("  ", f)
  throw new Error(`${failed.length} of ${raws.length} articles could not be read; nothing was imported.`)
}

if (database) {
  const url = process.env.DATABASE_URL ?? ""
  const staffEmail = process.env.VE_IMPORT_AS ?? ""
  if (!url || !staffEmail) throw new Error("Set DATABASE_URL and VE_IMPORT_AS (the editor account the posts are recorded as created by).")
  const write = args.includes("--write")
  const r = await importPostsToDatabase({ url, staffEmail, postPrefix: SITE_RULES.postPrefix, posts, rules: SITE_RULES, write })
  console.log(`${write ? "Imported" : "Dry run: would import"} ${write ? r.imported : r.toImport.length} of ${r.total}; already in the editor ${r.alreadyThere.length}.`)
} else {
  const email = process.env.VE_EMAIL ?? ""
  const password = process.env.VE_PASSWORD ?? ""
  if (!email || !password) throw new Error("Set VE_EMAIL and VE_PASSWORD (an editor account with the 'pages' permission), or use --database.")
  const client = await editorClient(base, email, password)
  const existing = await client.existing()
  let made = 0
  let skipped = 0
  const apiFailed: string[] = []
  for (const p of posts) {
    if (existing.has(`page:${SITE_RULES.postPrefix}/${p.slug}`)) {
      skipped++
      continue
    }
    const r = await client.createPost(p.title, p.slug, p.doc)
    if (r.status === 200) made++
    else apiFailed.push(`${p.slug}: ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`)
  }
  console.log(`Imported ${made}, already there ${skipped}, failed ${apiFailed.length}.`)
  for (const f of apiFailed) console.log("  ", f)
}
