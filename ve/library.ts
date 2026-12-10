import type { ListRule, SectionCopy, StartingWords } from "./core/schema"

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
  /**
   * The words the section starts with (the components show these until staff type their own). "sample" words are
   * template text that is never real content, so publishing is blocked while they are on a page; "starter" words are
   * generic but may be kept, after staff confirm it. The counselling button's words are real site copy and aren't
   * listed, and neither is the questions label, which counts the questions itself ("Questions / 01—03").
   */
  copy: SectionCopy
}

const text = (max: number, required = true) => ({ text: { max, required } })
const sample = (words: string, label: string): StartingWords => ({ text: words, level: "sample", label })
const starter = (words: string, label: string): StartingWords => ({ text: words, level: "starter", label })

export const SECTION_TYPES: Record<string, SectionType> = {
  hero: {
    label: "Page hero",
    description: "Big title, a short line under it and a counselling button.",
    basedOn: "Study Abroad page headings (eyebrow, display title, lede)",
    elements: { kicker: text(40, false), title: text(80), intro: text(240), cta: text(28) },
    copy: {
      words: {
        kicker: starter("Eduvert Study Abroad", "Small label"),
        title: sample("Your page title", "Page title"),
        intro: sample("One or two sentences that tell students what this page is about.", "Intro line"),
      },
    },
  },
  text: {
    label: "Heading and text",
    description: "A small label, a heading and a paragraph.",
    basedOn: "Home page section headings",
    elements: { kicker: text(40, false), title: text(80), body: text(900) },
    copy: {
      words: {
        kicker: starter("About this", "Small label"),
        title: sample("A clear heading", "Heading"),
        body: sample("Write the paragraph here. Keep it short and practical; students scan before they read.", "Paragraph"),
      },
    },
  },
  steps: {
    label: "Numbered steps",
    description: "A heading and 2 to 6 numbered steps.",
    basedOn: "\"Your journey\" roadmap numbering",
    elements: { kicker: text(40, false), title: text(80) },
    lists: { items: { min: 2, max: 6, fields: { title: { max: 50, required: true }, text: { max: 200, required: true } }, why: "The step row fits 2 to 6 steps." } },
    copy: {
      words: { kicker: starter("How it works", "Small label"), title: starter("Step by step", "Heading") },
      lists: {
        items: {
          itemLabel: "step",
          coded: [
            { title: starter("Choose a country", "Step title"), text: starter("Compare costs, courses and work rights with a counsellor.", "Step text") },
            { title: starter("Apply", "Step title"), text: starter("Shortlist universities and send strong applications.", "Step text") },
            { title: starter("Get your visa", "Step title"), text: starter("Prepare documents and interviews with us.", "Step text") },
          ],
          added: { title: sample("New step", "Step title"), text: sample("What happens in this step.", "Step text") },
        },
      },
    },
  },
  cards: {
    label: "Cards",
    description: "A heading and 2 to 9 cards with a title and a line.",
    basedOn: "Counsellor desk service cards",
    elements: { kicker: text(40, false), title: text(80) },
    lists: { items: { min: 2, max: 9, fields: { title: { max: 50, required: true }, text: { max: 160, required: true } }, why: "The card grid fits 2 to 9 cards." } },
    copy: {
      words: { kicker: starter("What we do", "Small label"), title: sample("Cards heading", "Heading") },
      lists: {
        items: {
          itemLabel: "card",
          coded: [0, 1, 2].map(() => ({ title: sample("Card title", "Card title"), text: sample("A short line about this.", "Card text") })),
          added: { title: sample("New card", "Card title"), text: sample("A short line about this.", "Card text") },
        },
      },
    },
  },
  faq: {
    label: "Questions (FAQ)",
    description: "The site's numbered question list (1 to 12 questions).",
    basedOn: "\"Before you book\" questions on the home page",
    elements: { kicker: text(40, false), title: text(60), support: text(120, false) },
    lists: { items: { min: 1, max: 12, fields: { question: { max: 140, required: true }, answer: { max: 700, required: true } }, why: "The numbered list reads well with up to 12 questions." } },
    copy: {
      words: { title: starter("Questions.", "Heading"), support: starter("Clear answers to what students ask most.", "Line under the heading") },
      lists: {
        items: {
          itemLabel: "question",
          coded: [
            { question: sample("A common question?", "Question"), answer: sample("A clear, short answer.", "Answer") },
            { question: sample("Another question?", "Question"), answer: sample("Another clear answer.", "Answer") },
          ],
          // The question list's own words for a new question (components/faq-index.tsx).
          added: { question: sample("A new question?", "Question"), answer: sample("The answer, in two or three short sentences.", "Answer") },
        },
      },
    },
  },
  "image-text": {
    label: "Image and text",
    description: "A photo beside a heading and a paragraph.",
    basedOn: "Reach band photo frames",
    elements: { kicker: text(40, false), title: text(80), body: text(700) },
    copy: {
      words: {
        kicker: starter("In practice", "Small label"),
        title: sample("Heading beside the photo", "Heading"),
        body: sample("Describe what the photo shows and why it matters.", "Paragraph"),
      },
    },
  },
  cta: {
    label: "Call to action",
    description: "A dark band with a heading, a line and a counselling button.",
    basedOn: "Blog counselling band",
    elements: { kicker: text(40, false), title: text(90), body: text(220), cta: text(28) },
    copy: {
      words: {
        kicker: starter("Eduvert counselling", "Small label"),
        title: starter("Your study abroad journey starts with the right guidance.", "Heading"),
        body: starter("Explore your options, find the right university and take the next step.", "Line"),
      },
    },
  },
}

/** The words a section shows for a part until staff type their own (from its `copy`). */
export const startWords = (type: string, part: string) => SECTION_TYPES[type].copy.words?.[part]?.text ?? ""
/** A list's starting items and its new-item words, as plain words (for the components). */
export function startItems(type: string, list = "items") {
  const copy = SECTION_TYPES[type].copy.lists![list]
  const plain = (item: Record<string, StartingWords>) => Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v.text]))
  return { coded: copy.coded.map(plain), added: plain(copy.added) }
}

export const SECTION_ORDER = Object.keys(SECTION_TYPES)
