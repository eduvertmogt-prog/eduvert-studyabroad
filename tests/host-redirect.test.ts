import { test } from "node:test"
import assert from "node:assert/strict"
import { siteRedirect } from "../lib/host-redirect.ts"
import { siteOrigin } from "../lib/site-url.ts"

test("www.eduvertoverseas.com goes to eduvertoverseas.com, keeping path and query", () => {
  const r = siteRedirect(new Request("https://www.eduvertoverseas.com/study-in-usa?utm_source=x"))
  assert.equal(r?.status, 301)
  assert.equal(r?.headers.get("location"), "https://eduvertoverseas.com/study-in-usa?utm_source=x")
})

test("the main address, workers.dev and form posts are served as usual", () => {
  assert.equal(siteRedirect(new Request("https://eduvertoverseas.com/")), null)
  assert.equal(siteRedirect(new Request("https://eduvert.eduvert-mogt.workers.dev/")), null)
  assert.equal(siteRedirect(new Request("https://www.eduvertoverseas.com/api/enquiries", { method: "POST" })), null)
})

test("canonical links use eduvertoverseas.com when no address is configured", () => {
  assert.equal(siteOrigin(), process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : "https://eduvertoverseas.com")
})
