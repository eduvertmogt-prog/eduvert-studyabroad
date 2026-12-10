import type { ReactNode } from "react";
import { ArticleCard } from "@/components/blog/article-card";
import { ArticleToc } from "@/components/blog/article-toc";
import { CounsellingCta } from "@/components/blog/counselling-cta";
import { ReadingProgress } from "@/components/blog/progress";
import { formatBlogDate } from "@/lib/blog/articles";
import type { BlogArticle } from "@/lib/blog/types";
import { ve, veListAttrs } from "./core/attrs";
import { headingIds, lines, listItems, numberedStart, parseInline, wordCount, POST_BLOCK_LABEL, POST_BODY, postFromDoc, safeHref, tableRows, type PostBlock } from "./core/post";
import type { PageDoc } from "./core/schema";

/**
 * A journal post from the editor, in the site's own article design (components/blog/article-view.tsx: same classes; the
 * body uses the .article-body styles for headings, lists and tables), with every part prepared for editing. `coded` is
 * the original article when the post was imported: its photo is used unless staff choose another, and its related
 * articles and previous/next links stay.
 */
function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.type === "strong") return <strong key={i}>{part.text}</strong>;
        if (part.type === "em") return <em key={i}>{part.text}</em>;
        if (part.type === "br") return <br key={i} />;
        if (part.type === "link") {
          const href = safeHref(part.href);
          if (!href) return part.text;
          const external = href.startsWith("http");
          return (
            <a key={i} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              {part.strong ? <strong>{part.text}</strong> : part.text}
            </a>
          );
        }
        return part.text;
      })}
    </>
  );
}

const fmt = (kind: "inline" | "lines" | "table", text: string) => ({ "data-ve-format": kind, "data-ve-source": text });

function Block({ block, index, ids }: { block: PostBlock; index: number; ids: Map<string, string> }): ReactNode {
  const id = `post.body.${block.key}`;
  const item = { "data-ve-item": block.key, "data-ve-list": "post.body", "data-ve-variant": block.kind };
  const label = `${POST_BLOCK_LABEL[block.kind]} ${index + 1}`;
  const text = ve(`${id}.text`, "text", label[0].toUpperCase() + label.slice(1), { max: POST_BODY.fields!.text.max });
  switch (block.kind) {
    case "heading":
      return <h2 id={ids.get(block.key)} {...item} {...text}>{block.text}</h2>;
    case "subheading":
      return <h3 id={ids.get(block.key)} {...item} {...text}>{block.text}</h3>;
    case "minorheading":
      return <h4 id={ids.get(block.key)} {...item} {...text}>{block.text}</h4>;
    case "list":
    case "numbered": {
      const Tag = block.kind === "numbered" ? "ol" : "ul";
      const { start, items } = block.kind === "numbered" ? numberedStart(block.text) : { start: undefined, items: lines(block.text) };
      return (
        <Tag start={start} {...item} {...text} {...fmt("lines", block.text)}>
          {listItems(items).map((entry, i) => (
            <li key={i}>
              <Inline text={entry.text} />
              {entry.sub.length ? (
                <Tag>
                  {entry.sub.map((line, j) => (
                    <li key={j}>
                      <Inline text={line} />
                    </li>
                  ))}
                </Tag>
              ) : null}
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <figure className="wp-block-table" {...item}>
          <table {...text} {...fmt("table", block.text)}>
            <tbody>
              {tableRows(block.text).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      );
    case "quote":
      return (
        <blockquote {...item} {...text} {...fmt("inline", block.text)}>
          <Inline text={block.text} />
        </blockquote>
      );
    case "spacer":
      // An empty line between blocks (imported articles use them for spacing); selectable so staff can remove it.
      return (
        <p {...item} {...ve(id, "box", `Empty line ${index + 1}`)}>
          {"\u00a0"}
        </p>
      );
    case "image":
      return block.image?.src ? (
        <img src={block.image.src} alt={block.image.alt} loading="lazy" decoding="async" {...item} {...ve(`${id}.image`, "image", `Image ${index + 1}`)} />
      ) : (
        <p {...item} {...ve(`${id}.image`, "image", `Image ${index + 1}`)}>
          Choose an image
        </p>
      );
    default:
      return (
        <p {...item} {...text} {...fmt("inline", block.text)}>
          <Inline text={block.text} />
        </p>
      );
  }
}

function ArticlePager({ label, article, align }: { label: string; article: BlogArticle["previous"]; align: "start" | "end" }) {
  if (!article) return <span />;
  return (
    <a className={`pager-link is-${align}`} href={`/blogs/${article.slug}`}>
      <span>{label}</span>
      <strong>{article.title}</strong>
    </a>
  );
}

export function PostArticle({ doc, coded }: { doc: PageDoc | null; coded: BlogArticle | null; editing?: boolean }) {
  const post = postFromDoc(doc);
  const ids = headingIds(post.blocks);
  const toc = post.blocks.flatMap((b) =>
    b.kind === "heading" || b.kind === "subheading" || b.kind === "minorheading" ? [{ id: ids.get(b.key)!, text: b.text, level: (b.kind === "heading" ? 2 : b.kind === "subheading" ? 3 : 4) as 2 | 3 | 4 }] : [],
  );
  const showToc = toc.length >= 2;
  // An imported post keeps the original reading time unless its words changed noticeably.
  const words = wordCount(post.blocks);
  const minutes = coded && Math.abs(words / 220 - coded.readingTime) < 0.75 + coded.readingTime * 0.15 ? coded.readingTime : Math.max(1, Math.round(words / 220));
  const image = post.image ?? (coded?.imageUrl ? { src: coded.imageUrl, alt: coded.imageAlt } : null);
  return (
    <main id="content" className="journal-article">
      <article className="shell">
        <div className={`article-frame${showToc ? " has-toc" : ""}`}>
          <ReadingProgress />
          <header className="article-header">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/blogs">Blogs</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{post.title}</span>
            </nav>
            <p className="journal-meta article-kicker">
              <span {...ve("post.category", "text", "Category", { max: 40 })}>{post.category}</span>
              <time dateTime={post.date} data-ve-format="date" data-ve-source={post.date} data-ve-date-order="dmy" {...ve("post.date", "text", "Date (YYYY-MM-DD)", { max: 10, note: "Write the date as YYYY-MM-DD. Visitors see it written out." })}>
                {formatBlogDate(post.date)}
              </time>
              <span className="article-reading">{minutes} min read</span>
            </p>
            <h1 {...ve("post.title", "text", "Title", { max: 140 })}>{post.title}</h1>
            <p className="article-excerpt" {...ve("post.summary", "text", "Summary", { max: 320, note: "Also shown on the journal list and in search results." })}>
              {post.summary}
            </p>
          </header>
          <figure className="article-figure">
            {image ? (
              <img src={image.src} alt={image.alt} width={coded?.imageWidth} height={coded?.imageHeight} fetchPriority="high" decoding="async" {...ve("post.image", "image", "Cover photo")} />
            ) : (
              <div className="journal-fallback" role="img" aria-label={post.title} {...ve("post.image", "box", "Cover (choose a photo)")} />
            )}
          </figure>
          {showToc ? <ArticleToc items={toc} /> : null}
          <div className="article-body" {...veListAttrs("post.body", "Article body", POST_BODY, "block")}>
            {post.blocks.map((block, index) => (
              <Block key={block.key} block={block} index={index} ids={ids} />
            ))}
          </div>
        </div>
      </article>
      <div className="shell journal-end">
        <a className="journal-back" href="/blogs">
          Back to Blogs
        </a>
        {coded && coded.related.length > 0 ? (
          <section className="journal-related" aria-labelledby="related-heading">
            <h2 id="related-heading">Related articles</h2>
            <ul className="journal-grid">
              {coded.related.map((item) => (
                <li key={item.slug}>
                  <ArticleCard article={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <nav className="journal-pager" aria-label="More articles">
          <ArticlePager label="Previous" article={coded?.previous ?? null} align="start" />
          <ArticlePager label="Next" article={coded?.next ?? null} align="end" />
        </nav>
      </div>
      <CounsellingCta />
    </main>
  );
}
