/**
 * The website's one address is www.eduvertoverseas.com. eduvertoverseas.com, and any plain http:// visit to either
 * name, goes there with a permanent redirect (path and query kept). The workers.dev address keeps working as it is.
 * Only GET and HEAD are redirected, so forms are never affected.
 */
export const CANONICAL_HOST = "www.eduvertoverseas.com"
const BARE_HOST = "eduvertoverseas.com"

export function siteRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null
  const url = new URL(request.url)
  const ours = url.hostname === CANONICAL_HOST || url.hostname === BARE_HOST
  if (!ours) return null
  if (url.hostname === CANONICAL_HOST && url.protocol === "https:") return null
  url.hostname = CANONICAL_HOST
  url.protocol = "https:"
  url.port = ""
  return Response.redirect(url.toString(), 301)
}
