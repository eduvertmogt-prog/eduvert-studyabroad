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
}

const docs: Record<string, DocEntry> = {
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
    sectionTypes: Object.fromEntries(Object.entries(SECTION_TYPES).map(([type, def]) => [type, { lists: def.lists, elements: def.elements }])),
  } satisfies SiteRules,
  docs,
  /** Pages staff build from the section library live under this address. */
  composedPrefix: "/p",
  composedRules: { sections: { allowed: SECTION_ORDER, max: 30 } } satisfies DocRules,
  postRules: {} satisfies DocRules,
  /** Addresses staff can never take for a new page. */
  reservedPaths: ["/edit", "/media", "/api", "/admin", "/_next", "/blogs", "/exams", "/studyabroad"],
}

/** The section library (labels, descriptions, where each design comes from) for the editor. */
export const LIBRARY = SECTION_TYPES

export const isEditablePath = (path: string) => Boolean(docs[`page:${path}`])
