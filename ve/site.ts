import type { CssRules } from "./core/css"
import type { DocRules, ListRule, SiteRules } from "./core/schema"
import { SECTION_ORDER, SECTION_TYPES } from "./library"

/**
 * Study Abroad site settings and editing rules. The editor core (ve/core) is shared by both sites; this file is what
 * makes it this site's editor: its fonts, colours and breakpoint (so the two visual styles never mix), which pages
 * can be edited, and the rules for each (locked elements, list sizes, text limits). The server enforces these.
 */
export const SITE = {
  key: "sa",
  name: "EduVert Study Abroad",
  /** The home page's animations and layout switch to their desktop version above 900px (reach-band.tsx, globals.css). */
  mobileMax: 900,
  /** Widths the publishing checks and the review use. Tablet uses the mobile layout settings on this site. */
  checkWidths: { desktop: 1280, tablet: 820, mobile: 390 },
  /** Fonts the site already loads (no new downloads, no font service). */
  fonts: {
    site: '"Aeonik", Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    system: "system-ui, -apple-system, Segoe UI, Arial, sans-serif",
  } as Record<string, string>,
  fontLabels: { site: "Aeonik (site font)", serif: "Georgia (serif)", system: "System sans" } as Record<string, string>,
  /** The site's design-system colours (app/globals.css). Staff can still pick any colour. */
  palette: [
    { name: "Ink", value: "#102c3e" },
    { name: "Primary", value: "#0b75a2" },
    { name: "Primary hover", value: "#08658c" },
    { name: "Muted", value: "#526875" },
    { name: "Cyan", value: "#00d9e7" },
    { name: "Pink", value: "#ff5db0" },
    { name: "Yellow", value: "#f9f91e" },
    { name: "Ivory", value: "#f7f8f5" },
    { name: "Surface", value: "#e7f3f7" },
    { name: "Paper", value: "#ffffff" },
    { name: "Line", value: "#dce6ea" },
  ],
}

export const CSS_RULES: CssRules = { fonts: SITE.fonts, mobileMax: SITE.mobileMax }

/* ---------- list rules (shared with the components that render the lists) ---------- */

export const LISTS = {
  homeFaqs: { min: 1, max: 10, fields: { question: { max: 140, required: true }, answer: { max: 600, required: true } }, why: "The question index is numbered and reads well with up to 10." },
} satisfies Record<string, ListRule>

/* ---------- locks for the pinned scroll scenes ---------- */

/**
 * The hero flight and the "why" band are pinned scroll scenes: GSAP pins them and measures their parts to fly the
 * plane and to fit the story columns. Moving or resizing anything inside would break those measurements, so position
 * and size are locked there (words and look can still change, within limits checked before publishing).
 */
export const PINNED_WHY = "This is inside a pinned scroll animation that measures where its parts are, so position and size can't change here. Words and look can."
const PINNED = { lock: "geometry" as const, why: PINNED_WHY }

/** The reach band's three photo frames are slots the reveal animation measures; the stat numbers count up in them. */
const REACH_SLOT = { lock: "geometry" as const, why: "The photo frames are fixed slots the reveal animation measures. Change the photo, number and label instead." }

/* ---------- which documents can be edited ---------- */

export interface DocEntry {
  kind: "fixed" | "template"
  title: string
  path: string | null
  group?: string
  rules?: DocRules
  template?: string
  usedBy?: string[]
  /** The site-wide header and footer document. */
  sitewide?: boolean
}

/**
 * The header and footer are one site-wide document ("Header and footer"): every page shows it. On other pages they
 * are locked and say where to edit them. Their files are marked shared in vite.config.ts.
 */
export const SHARED = { key: "template:site", path: "/site-header-footer" }
const SHARED_LOCK = { lock: "all" as const, why: "Part of the header and footer every page shares: edit it once in \"Header and footer (every page)\"." }
const sharedLocks = { "site-header.*": SHARED_LOCK, "site-footer.*": SHARED_LOCK }

/** The advertising landing page and its thank-you page (their own header and footer; the enquiry form stays in code). */
const LANDING_RULES: DocRules = {
  elements: {
    "dock.*": { lock: "geometry", why: "This bar floats over the page and shows or hides as visitors scroll: change its words and colours, not its place." },
    "header.*": { lock: "geometry", why: "The landing header's layout stays as designed: change its words and colours." },
  },
}

/** Coded pages prepared for the editor (every element is prepared by the build plugin; see vite.config.ts). */
const PAGES: { path: string; title: string; group: string }[] = [
  { path: "/study-abroad", title: "Study abroad", group: "Main pages" },
  { path: "/about", title: "About", group: "Main pages" },
  { path: "/contact", title: "Contact", group: "Main pages" },
  { path: "/exams", title: "Exams (IELTS, TOEFL, PTE)", group: "Main pages" },
  { path: "/blogs", title: "Journal (list of articles)", group: "Main pages" },
  { path: "/privacy-policy", title: "Privacy policy", group: "Policies" },
  { path: "/terms-and-conditions", title: "Terms and conditions", group: "Policies" },
  { path: "/cancellation-policy", title: "Cancellation policy", group: "Policies" },
  { path: "/return-refund-policy", title: "Return and refund policy", group: "Policies" },
]
/** Pages that share one coded design: a template holds the shared look, each page its own words. */
const COUNTRIES = [
  { path: "/study-in-united-kingdom", title: "Study in the United Kingdom" },
  { path: "/study-in-usa", title: "Study in the USA" },
  { path: "/study-in-canada", title: "Study in Canada" },
  { path: "/study-in-australia", title: "Study in Australia" },
  { path: "/study-in-ireland", title: "Study in Ireland" },
  { path: "/study-in-france", title: "Study in France" },
  { path: "/study-in-new-zealand", title: "Study in New Zealand" },
]
const EXAMS = [
  { path: "/exams/ielts", title: "IELTS" },
  { path: "/exams/toefl", title: "TOEFL" },
  { path: "/exams/pte", title: "PTE Academic" },
]
const SHARED_DESIGN = (what: string) => ({
  elements: { "*": { lock: "content" as const, why: `This is the shared ${what} design: colours, sizes and spacing change on every ${what} page. Words and photos are edited on each page.` } },
})

const docs: Record<string, DocEntry> = {
  ...Object.fromEntries(PAGES.map((p) => [`page:${p.path}`, { kind: "fixed" as const, title: p.title, path: p.path, group: p.group }])),
  ...Object.fromEntries(COUNTRIES.map((c) => [`page:${c.path}`, { kind: "fixed" as const, title: c.title, path: c.path, group: "Country pages", template: "country" }])),
  ...Object.fromEntries(EXAMS.map((e) => [`page:${e.path}`, { kind: "fixed" as const, title: e.title, path: e.path, group: "Exam pages", template: "exam" }])),
  "template:country": { kind: "template", title: "Country page design (shared by 7 countries)", path: COUNTRIES[0].path, group: "Shared templates", usedBy: COUNTRIES.map((c) => c.path), rules: SHARED_DESIGN("country") },
  "template:exam": { kind: "template", title: "Exam page design (shared by 3 exams)", path: EXAMS[0].path, group: "Shared templates", usedBy: EXAMS.map((e) => e.path), rules: SHARED_DESIGN("exam") },
  "page:/studyabroad": { kind: "fixed", title: "Ad landing page (/studyabroad)", path: "/studyabroad", group: "Landing page", rules: LANDING_RULES },
  "page:/studyabroad/thank-you": { kind: "fixed", title: "Ad landing thank-you page", path: "/studyabroad/thank-you", group: "Landing page", rules: LANDING_RULES },
  [SHARED.key]: {
    kind: "template",
    title: "Header and footer (every page)",
    path: SHARED.path,
    group: "Shared templates",
    usedBy: [SHARED.path],
    sitewide: true,
    rules: {
      elements: {
        "*": { lock: "all", why: "This page only previews the header and footer. Edit page content on its own page." },
        // The header hides on scroll and opens menus and the booking dialog; the footer fades in: words and colours only.
        "site-header.*": { lock: "geometry", why: "The header's layout, menus and scroll behaviour stay as designed: change its words and colours." },
        "site-footer.*": { lock: "geometry", why: "The footer's layout and its fade-in stay as designed: change its words and colours." },
      },
    },
  },
  "page:/": {
    kind: "fixed",
    title: "Home page",
    path: "/",
    group: "Main pages",
    rules: {
      elements: {
        "hero-flight*": PINNED,
        "why-band*": PINNED,
        "reach.stat1": REACH_SLOT,
        "reach.stat2": REACH_SLOT,
        "reach.stat3": REACH_SLOT,
        "reach.title.lead": { text: { max: 24, required: true }, why: "Keep it short: the line is sized to fit beside the underlined words." },
        "reach.title.mark": { text: { max: 24, required: true }, why: "The underline is drawn to the width of these words." },
      },
      lists: { "home.faqs": LISTS.homeFaqs },
    },
  },
}

export const SITE_RULES = {
  site: {
    fonts: SITE.fonts,
    sectionTypes: Object.fromEntries(Object.entries(SECTION_TYPES).map(([type, def]) => [type, { label: def.label, lists: def.lists, elements: def.elements, copy: def.copy }])),
    sharedLocks,
  } satisfies SiteRules,
  docs,
  /** The site-wide document the header and footer read (ve/core/shared.tsx). */
  shared: SHARED,
  /** Pages staff build from the section library live under this address. */
  composedPrefix: "/p",
  composedRules: { sections: { allowed: SECTION_ORDER, max: 30 } } satisfies DocRules,
  /** Blog posts made or imported in the editor live under this address (rules: ve/core/post.ts). */
  postPrefix: "/blogs",
  /** Addresses staff can never take for a new page. */
  reservedPaths: ["/edit", "/media", "/api", "/admin", "/_next", "/blogs", "/exams", "/studyabroad"],
}

/** The section library (labels, descriptions, where each design comes from) for the editor. */
export const LIBRARY = SECTION_TYPES

export const isEditablePath = (path: string) => Boolean(docs[`page:${path}`])
