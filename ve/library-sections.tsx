import type { ReactNode } from "react"
import { FaqIndex } from "@/components/faq-index"
import { ve, veImage, veList, veListAttrs, veText } from "./core/attrs"
import type { PageDoc, SectionRef } from "./core/schema"
import { SECTION_TYPES, startItems, startWords as w } from "./library"
import { BookingButton } from "./library-button"
import "./library.css"

/**
 * Study Abroad section library: the components. They use the site's own classes (shell, section, eyebrow,
 * section-title, lede, btn, the FAQ index) so a page built here matches the coded Study Abroad pages. Every element
 * has a section-scoped id ("s3.title"), so staff edit and style it on the canvas like any prepared page.
 */

type Props = { doc: PageDoc | null; s: string }
const id = (s: string, part: string) => `${s}.${part}`
const t = (doc: PageDoc | null, s: string, part: string, fallback: string) => veText(doc, id(s, part), fallback)

function Shell({ s, label, tone, children }: { s: string; label: string; tone?: "paper" | "surface"; children: ReactNode }) {
  return (
    <section className="section" style={tone === "surface" ? { background: "var(--color-surface)" } : tone === "paper" ? { background: "var(--color-paper)" } : undefined} {...ve(id(s, "section"), "box", `${label} background`)}>
      <div className="shell">{children}</div>
    </section>
  )
}

function Heading({ doc, s, kicker, title }: Props & { kicker: string; title: string }) {
  const k = t(doc, s, "kicker", kicker)
  return (
    <header className="vel-head">
      {k ? (
        <p className="eyebrow" {...ve(id(s, "kicker"), "text", "Small label", { max: 40 })}>
          {k}
        </p>
      ) : null}
      <h2 className="section-title" {...ve(id(s, "title"), "text", "Heading", { max: 80 })}>
        {t(doc, s, "title", title)}
      </h2>
    </header>
  )
}

function Hero({ doc, s }: Props) {
  return (
    <section className="vel-hero" aria-label="Page introduction" {...ve(id(s, "section"), "box", "Hero background")}>
      <div className="shell">
        <p className="eyebrow" {...ve(id(s, "kicker"), "text", "Small label", { max: 40 })}>
          {t(doc, s, "kicker", w("hero", "kicker"))}
        </p>
        <h1 className="display" {...ve(id(s, "title"), "text", "Page title", { max: 80 })}>
          {t(doc, s, "title", w("hero", "title"))}
        </h1>
        <p className="lede" {...ve(id(s, "intro"), "text", "Intro line", { max: 240 })}>
          {t(doc, s, "intro", w("hero", "intro"))}
        </p>
        <BookingButton attrs={ve(id(s, "cta"), "button", "Counselling button", { max: 28, note: "Opens the counselling booking form." })}>
          {t(doc, s, "cta", "Book a counselling")}
        </BookingButton>
      </div>
    </section>
  )
}

function Text({ doc, s }: Props) {
  return (
    <Shell s={s} label="Text section">
      <Heading doc={doc} s={s} kicker={w("text", "kicker")} title={w("text", "title")} />
      <p className="lede vel-body" {...ve(id(s, "body"), "text", "Paragraph", { max: 900 })}>
        {t(doc, s, "body", w("text", "body"))}
      </p>
    </Shell>
  )
}

const pad2 = (n: number) => String(n).padStart(2, "0")

function Steps({ doc, s }: Props) {
  const rule = SECTION_TYPES.steps.lists!.items
  const words = startItems("steps")
  const coded = words.coded as { title: string; text: string }[]
  return (
    <Shell s={s} label="Steps section" tone="paper">
      <Heading doc={doc} s={s} kicker={w("steps", "kicker")} title={w("steps", "title")} />
      <ol className="vel-steps" {...veListAttrs(id(s, "items"), "Steps", rule, "step")}>
        {veList(doc, id(s, "items"), coded, rule, () => words.added as { title: string; text: string }).map(({ key, item, attrs }, index) => (
          <li key={key} className="vel-step" {...attrs} {...ve(id(s, `items.${key}`), "box", `Step ${index + 1}`)}>
            <span className="vel-step-no">{pad2(index + 1)}</span>
            <h3 {...ve(id(s, `items.${key}.title`), "text", "Step title", { max: 50 })}>{t(doc, s, `items.${key}.title`, item.title)}</h3>
            <p {...ve(id(s, `items.${key}.text`), "text", "Step text", { max: 200 })}>{t(doc, s, `items.${key}.text`, item.text)}</p>
          </li>
        ))}
      </ol>
    </Shell>
  )
}

function Cards({ doc, s }: Props) {
  const rule = SECTION_TYPES.cards.lists!.items
  const words = startItems("cards")
  const coded = words.coded as { title: string; text: string }[]
  return (
    <Shell s={s} label="Cards section" tone="surface">
      <Heading doc={doc} s={s} kicker={w("cards", "kicker")} title={w("cards", "title")} />
      <ul className="vel-cards" {...veListAttrs(id(s, "items"), "Cards", rule, "card")}>
        {veList(doc, id(s, "items"), coded, rule, () => words.added as { title: string; text: string }).map(({ key, item, attrs }, index) => (
          <li key={key} className="vel-card" {...attrs} {...ve(id(s, `items.${key}`), "box", `Card ${index + 1}`)}>
            <h3 {...ve(id(s, `items.${key}.title`), "text", "Card title", { max: 50 })}>{t(doc, s, `items.${key}.title`, item.title)}</h3>
            <p {...ve(id(s, `items.${key}.text`), "text", "Card text", { max: 160 })}>{t(doc, s, `items.${key}.text`, item.text)}</p>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

function Faq({ doc, s }: Props) {
  return (
    <div {...ve(id(s, "section"), "box", "Questions section")}>
      <FaqIndex
        id={`${s}-questions`}
        eyebrow="Questions / 01—02"
        title={w("faq", "title")}
        support={w("faq", "support")}
        items={startItems("faq").coded as { question: string; answer: string }[]}
        editable={{ doc, prefix: s, list: id(s, "items"), rule: SECTION_TYPES.faq.lists!.items }}
      />
    </div>
  )
}

function ImageText({ doc, s }: Props) {
  const image = veImage(doc, id(s, "image"), { src: "/reach/universities.jpg", alt: "Stone university courtyard with arched walkways and a central path" })
  return (
    <Shell s={s} label="Image and text section">
      <div className="vel-split">
        <img className="vel-photo" src={image.src} alt={image.alt} loading="lazy" decoding="async" {...ve(id(s, "image"), "image", "Photo")} />
        <div>
          <Heading doc={doc} s={s} kicker={w("image-text", "kicker")} title={w("image-text", "title")} />
          <p className="lede vel-body" {...ve(id(s, "body"), "text", "Paragraph", { max: 700 })}>
            {t(doc, s, "body", w("image-text", "body"))}
          </p>
        </div>
      </div>
    </Shell>
  )
}

function Cta({ doc, s }: Props) {
  return (
    <section className="vel-cta" aria-label="Call to action" {...ve(id(s, "section"), "box", "Call-to-action band")}>
      <div className="shell">
        <p className="eyebrow" {...ve(id(s, "kicker"), "text", "Small label", { max: 40 })}>
          {t(doc, s, "kicker", w("cta", "kicker"))}
        </p>
        <h2 {...ve(id(s, "title"), "text", "Heading", { max: 90 })}>{t(doc, s, "title", w("cta", "title"))}</h2>
        <p className="vel-line" {...ve(id(s, "body"), "text", "Line", { max: 220 })}>
          {t(doc, s, "body", w("cta", "body"))}
        </p>
        <BookingButton attrs={ve(id(s, "cta"), "button", "Counselling button", { max: 28, note: "Opens the counselling booking form." })}>
          {t(doc, s, "cta", "Talk to our counsellors")}
        </BookingButton>
      </div>
    </section>
  )
}

const COMPONENTS: Record<string, (props: Props) => ReactNode> = { hero: Hero, text: Text, steps: Steps, cards: Cards, faq: Faq, "image-text": ImageText, cta: Cta }

/** Renders a built page's sections in order. Unknown types (removed from the library) render nothing. */
export function LibrarySections({ doc, sections }: { doc: PageDoc | null; sections: SectionRef[] }) {
  return (
    <>
      {sections.map((section) => {
        const Component = COMPONENTS[section.type]
        return Component ? (
          <div key={section.id} data-ve-section={section.id} data-ve-section-type={section.type} data-ve-label={SECTION_TYPES[section.type].label}>
            <Component doc={doc} s={section.id} />
          </div>
        ) : null
      })}
    </>
  )
}
