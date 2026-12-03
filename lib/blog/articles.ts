import rawIndex from "../../exports/study-abroad/index.json";
import type { BlogArticle, BlogSummary, TocItem } from "./types";

declare global {
  interface ImportMeta {
    glob: (
      pattern: string,
      options?: {
        eager?: boolean;
        import?: string;
        query?: string;
      },
    ) => Record<string, unknown>;
  }
}

type RawFeatured = {
  alt?: string;
  localPath?: string;
  width?: number;
  height?: number;
};

type RawArticle = {
  title: string;
  slug: string;
  publicationDate: string;
  publicationDateGmt: string;
  modifiedDate: string;
  modifiedDateGmt: string;
  category: string;
  excerpt: string;
  file: string;
  images?: { featured?: RawFeatured };
  content?: string;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "to",
  "for",
  "in",
  "on",
  "with",
  "your",
  "you",
  "how",
  "what",
  "why",
  "is",
  "are",
  "from",
  "by",
  "at",
  "as",
  "it",
  "its",
  "this",
  "that",
  "be",
  "can",
  "will",
  "who",
  "which",
  "into",
  "over",
  "than",
  "vs",
  "not",
  "do",
  "does",
  "should",
  "need",
  "needs",
  "every",
  "before",
  "after",
  "when",
  "where",
  "their",
  "they",
  "them",
  "our",
  "we",
  "if",
  "but",
  "about",
  "just",
  "more",
  "most",
  "best",
  "top",
  "guide",
  "step",
  "really",
  "between",
  "based",
  "study",
  "studying",
  "abroad",
  "student",
  "students",
  "indian",
  "international",
  "education",
]);

const LOCAL_PATHS = new Set([
  "/",
  "/study-abroad",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cancellation-policy",
  "/return-refund-policy",
  "/exams",
  "/exams/ielts",
  "/exams/toefl",
  "/exams/pte",
  "/blogs",
  "/study-in-united-kingdom",
  "/study-in-usa",
  "/study-in-canada",
  "/study-in-australia",
  "/study-in-ireland",
  "/study-in-france",
  "/study-in-new-zealand",
]);

const EDUVERT_HOSTS = new Set(["www.eduvert.co", "eduvert.co"]);

const articleModules = import.meta.glob("../../exports/study-abroad/articles/*.json", {
  eager: true,
  import: "default",
});

const imageModules = import.meta.glob("../../exports/study-abroad/images/*.{png,jpg,jpeg,webp}", {
  eager: true,
  import: "default",
  query: "?url",
});

function fileName(path: string) {
  return path.split(/[/\\]/).pop() ?? path;
}

function asArticle(value: unknown): RawArticle | null {
  const data =
    value && typeof value === "object" && "default" in value
      ? (value as { default: unknown }).default
      : value;
  if (!data || typeof data !== "object") return null;
  const article = data as RawArticle;
  if (typeof article.slug !== "string" || typeof article.title !== "string") return null;
  return article;
}

function asUrl(value: unknown) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "default" in value) {
    const nested = (value as { default: unknown }).default;
    if (typeof nested === "string") return nested;
  }
  return null;
}

const contentBySlug = new Map<string, RawArticle>();
for (const mod of Object.values(articleModules)) {
  const article = asArticle(mod);
  if (article) contentBySlug.set(article.slug, article);
}

const imageByName = new Map<string, string>();
for (const [path, mod] of Object.entries(imageModules)) {
  const url = asUrl(mod);
  if (url) imageByName.set(fileName(path), url);
}

function decodeEntities(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, digits: string) => String.fromCodePoint(Number(digits)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&hellip;/gi, "…")
    .replace(/&rsquo;|&lsquo;|&#8217;|&#8216;/gi, "’")
    .replace(/&rdquo;|&ldquo;/gi, "”")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&");
}

function plainText(html: string) {
  return decodeEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readingTime(html: string) {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatBlogDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return value;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

function blogIso(local: string, gmt: string) {
  if (local === gmt) return `${local}Z`;
  return `${local}+05:30`;
}

function slugify(text: string) {
  const base = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  const safe = base || "section";
  return /^[0-9]/.test(safe) ? `s-${safe}` : safe;
}

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function mapPath(pathname: string, slugs: Set<string>) {
  let path = pathname.replace(/\/+$/, "") || "/";
  try {
    path = decodeURIComponent(path);
  } catch {
    return null;
  }
  if (LOCAL_PATHS.has(path)) return path;
  if (path.startsWith("/blogs/")) {
    const slug = path.slice("/blogs/".length);
    return slug && !slug.includes("/") && slugs.has(slug) ? `/blogs/${slug}` : null;
  }
  const slug = path.slice(1);
  if (slug && !slug.includes("/") && slugs.has(slug)) return `/blogs/${slug}`;
  return null;
}

function classifyHref(raw: string, slugs: Set<string>) {
  const value = decodeEntities(raw).trim();
  if (!value) return null;
  if (/^(mailto:|tel:)/i.test(value)) return { href: value, external: false };
  if (value.startsWith("/") && !value.startsWith("//") && !/\s/.test(value)) {
    const hashIndex = value.indexOf("#");
    const beforeHash = hashIndex === -1 ? value : value.slice(0, hashIndex);
    const hash = hashIndex === -1 ? "" : value.slice(hashIndex);
    const queryIndex = beforeHash.indexOf("?");
    const pathname = queryIndex === -1 ? beforeHash : beforeHash.slice(0, queryIndex);
    const mapped = mapPath(pathname, slugs);
    if (!mapped) return { href: value, external: false };
    return { href: `${mapped}${hash}`, external: false };
  }
  if (!/^https?:\/\//i.test(value)) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (!url.hostname.includes(".")) return null;
  if (EDUVERT_HOSTS.has(url.hostname.toLowerCase())) {
    const mapped = mapPath(url.pathname, slugs);
    if (mapped) return { href: `${mapped}${url.hash}`, external: false };
    return { href: url.toString(), external: true };
  }
  return { href: url.toString(), external: true };
}

function removeAttr(attrs: string, name: string) {
  const pattern = new RegExp(`\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s"'>]+)`, "i");
  return attrs.replace(pattern, "");
}

function upsertAttr(attrs: string, name: string, value: string) {
  return `${removeAttr(attrs, name)} ${name}="${escapeAttr(value)}"`;
}

const KEPT_ANCHOR_ATTRS = new Set(["title", "class", "id"]);

function anchorAttributes(source: string) {
  const found: { name: string; value: string }[] = [];
  const pattern = /([A-Za-z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    found.push({ name: match[1], value: match[2] ?? match[3] ?? match[4] ?? "" });
  }
  return found;
}

function prepareHtml(html: string, slugs: Set<string>) {
  const used = new Set<string>();
  const toc: TocItem[] = [];
  let nextHtml = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+)/gi, "");

  nextHtml = nextHtml.replace(/<h([1-6])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (_match, level: string, attrs: string | undefined, inner: string) => {
    const text = plainText(inner);
    if (!text) return "";
    let headingLevel = Number(level);
    if (headingLevel === 1) headingLevel = 2;
    if (headingLevel > 4) return `<h${level}${attrs ?? ""}>${inner}</h${level}>`;
    let id = slugify(text);
    let suffix = 2;
    while (used.has(id)) {
      id = `${slugify(text)}-${suffix}`;
      suffix += 1;
    }
    used.add(id);
    toc.push({ id, text, level: headingLevel as 2 | 3 | 4 });
    const withId = upsertAttr(attrs ?? "", "id", id);
    return `<h${headingLevel}${withId}>${inner}</h${headingLevel}>`;
  });

  nextHtml = nextHtml.replace(/<a\b([^>]*)>/gi, (_match, attrs: string) => {
    const found = anchorAttributes(attrs);
    const href = found.find((item) => item.name.toLowerCase() === "href");
    const next = href ? classifyHref(href.value, slugs) : null;
    const parts = found
      .filter((item) => KEPT_ANCHOR_ATTRS.has(item.name.toLowerCase()))
      .map((item) => `${item.name}="${escapeAttr(decodeEntities(item.value))}"`);
    if (next) {
      parts.push(`href="${escapeAttr(next.href)}"`);
      if (next.external) {
        parts.push('target="_blank"');
        parts.push('rel="noopener noreferrer"');
      }
    }
    return `<a${parts.length ? ` ${parts.join(" ")}` : ""}>`;
  });

  return { html: nextHtml, toc };
}

function keywords(title: string) {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 1 && !STOP_WORDS.has(word)),
  );
}

function toSummary(article: BlogSummary): BlogSummary {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    dateLabel: article.dateLabel,
    publishedIso: article.publishedIso,
    modifiedIso: article.modifiedIso,
    imageUrl: article.imageUrl,
    imageAlt: article.imageAlt,
    imageWidth: article.imageWidth,
    imageHeight: article.imageHeight,
    readingTime: article.readingTime,
  };
}

function relatedArticles(current: BlogSummary, all: BlogSummary[]) {
  const words = keywords(current.title);
  const currentTime = Date.parse(current.publishedIso);
  return all
    .filter((article) => article.slug !== current.slug)
    .map((article) => {
      const other = keywords(article.title);
      let score = 0;
      for (const word of words) {
        if (other.has(word)) score += 1;
      }
      const distance = Math.abs(Date.parse(article.publishedIso) - currentTime);
      return { article, score, distance };
    })
    .sort((a, b) => b.score - a.score || a.distance - b.distance)
    .slice(0, 3)
    .map((item) => toSummary(item.article));
}

const indexArticles = (rawIndex as { articles: RawArticle[] }).articles;

const prepared = indexArticles
  .map((entry) => {
    const full = contentBySlug.get(entry.slug);
    const content = full?.content ?? "";
    const featured = entry.images?.featured;
    const localName = featured?.localPath ? fileName(featured.localPath) : "";
    const imageUrl = localName ? (imageByName.get(localName) ?? null) : null;
    const summary: BlogSummary = {
      slug: entry.slug,
      title: entry.title,
      excerpt: entry.excerpt,
      category: entry.category || "Study Abroad",
      dateLabel: formatBlogDate(entry.publicationDate),
      publishedIso: blogIso(entry.publicationDate, entry.publicationDateGmt),
      modifiedIso: blogIso(entry.modifiedDate, entry.modifiedDateGmt),
      imageUrl,
      imageAlt: featured?.alt?.trim() || entry.title,
      imageWidth: featured?.width || 1400,
      imageHeight: featured?.height || 820,
      readingTime: readingTime(content),
    };
    return { summary, content };
  })
  .sort((a, b) => (a.summary.publishedIso < b.summary.publishedIso ? 1 : a.summary.publishedIso > b.summary.publishedIso ? -1 : 0));

const slugs = new Set(prepared.map((item) => item.summary.slug));

const articles: BlogArticle[] = prepared.map((item, index) => {
  const { html, toc } = prepareHtml(item.content, slugs);
  const summaries = prepared.map((entry) => entry.summary);
  return {
    ...item.summary,
    contentHtml: html,
    toc,
    related: relatedArticles(item.summary, summaries),
    previous: prepared[index + 1] ? toSummary(prepared[index + 1].summary) : null,
    next: prepared[index - 1] ? toSummary(prepared[index - 1].summary) : null,
  };
});

const bySlug = new Map(articles.map((article) => [article.slug, article]));

export function getBlogSummaries() {
  return articles.map(toSummary);
}

export function getBlogArticle(slug: string) {
  return bySlug.get(slug) ?? null;
}
