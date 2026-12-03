import type { ListRule } from "./core/schema"

/**
 * Study Abroad section library: the rules (no React). Each section reuses the site's own design system (shell,
 * section spacing, eyebrow, section title, lede, buttons, the FAQ index), so a page staff build looks like the rest
 * of the Study Abroad site and never like the Digital Marketing site. Components are in library-sections.tsx.
 * Element and list ids are relative to the section ("title", "items") and become "s3.title".
 */

export interface SectionType {
  label: string
  description: string
  /** Where the design comes from. */
  basedOn: string
  lists?: Record<string, ListRule>
  elements?: Record<string, { text?: { max: number; required?: boolean } }>
}

const text = (max: number, required = true) => ({ text: { max, required } })

export const SECTION_TYPES: Record<string, SectionType> = {
  hero: {
    label: "Page hero",
    description: "Big title, a short line under it and a counselling button.",
    basedOn: "Study Abroad page headings (eyebrow, display title, lede)",
    elements: { kicker: text(40, false), title: text(80), intro: text(240), cta: text(28) },
  },
  text: {
    label: "Heading and text",
    description: "A small label, a heading and a paragraph.",
    basedOn: "Home page section headings",
    elements: { kicker: text(40, false), title: text(80), body: text(900) },
  },
  steps: {
    label: "Numbered steps",
    description: "A heading and 2 to 6 numbered steps.",
    basedOn: "\"Your journey\" roadmap numbering",
    elements: { kicker: text(40, false), title: text(80) },
    lists: { items: { min: 2, max: 6, fields: { title: { max: 50, required: true }, text: { max: 200, required: true } }, why: "The step row fits 2 to 6 steps." } },
  },
  cards: {
    label: "Cards",
    description: "A heading and 2 to 9 cards with a title and a line.",
    basedOn: "Counsellor desk service cards",
    elements: { kicker: text(40, false), title: text(80) },
    lists: { items: { min: 2, max: 9, fields: { title: { max: 50, required: true }, text: { max: 160, required: true } }, why: "The card grid fits 2 to 9 cards." } },
  },
  faq: {
    label: "Questions (FAQ)",
    description: "The site's numbered question list (1 to 12 questions).",
    basedOn: "\"Before you book\" questions on the home page",
    elements: { kicker: text(40, false), title: text(60), support: text(120, false) },
    lists: { items: { min: 1, max: 12, fields: { question: { max: 140, required: true }, answer: { max: 700, required: true } }, why: "The numbered list reads well with up to 12 questions." } },
  },
  "image-text": {
    label: "Image and text",
    description: "A photo beside a heading and a paragraph.",
    basedOn: "Reach band photo frames",
    elements: { kicker: text(40, false), title: text(80), body: text(700) },
  },
  cta: {
    label: "Call to action",
    description: "A dark band with a heading, a line and a counselling button.",
    basedOn: "Blog counselling band",
    elements: { kicker: text(40, false), title: text(90), body: text(220), cta: text(28) },
  },
}

export const SECTION_ORDER = Object.keys(SECTION_TYPES)
