/**
 * www.eduvertoverseas.com goes to eduvertoverseas.com (permanent redirect, path and query kept), so the website has one
 * address. The workers.dev address keeps working as it is. Only GET and HEAD are redirected, so forms are never affected.
 */
export const CANONICAL_HOST = "eduvertoverseas.com"

export function siteRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null
  const url = new URL(request.url)
  if (url.hostname !== `www.${CANONICAL_HOST}`) return null
  url.hostname = CANONICAL_HOST
  url.protocol = "https:"
  url.port = ""
  return Response.redirect(url.toString(), 301)
}
