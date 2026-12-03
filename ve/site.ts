import type { CssRules } from "./css"

/**
 * Study Abroad site settings for the visual editor. This is the only editor file that differs between the sites:
 * each site keeps its own fonts, colours and layout breakpoint, so the two visual styles never mix.
 */
export const SITE = {
  key: "sa",
  name: "EduVert Study Abroad",
  /** The home page's animations and layout switch to their desktop version above 900px (reach-band.tsx, globals.css). */
  mobileMax: 900,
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
  /** Pages that have been prepared for the editor. Other pages are still coded only. */
  pages: [{ path: "/", label: "Home page (reach band)" }],
} as const

export const CSS_RULES: CssRules = { fonts: SITE.fonts, mobileMax: SITE.mobileMax }

export const isEditablePath = (path: string) => SITE.pages.some((page) => page.path === path)
