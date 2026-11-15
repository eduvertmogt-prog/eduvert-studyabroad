import { ArticleCard } from "./article-card";
import { ArticleToc } from "./article-toc";
import { CounsellingCta } from "./counselling-cta";
import { ReadingProgress } from "./progress";
import type { BlogArticle } from "@/lib/blog/types";

function ArticlePager({
  label,
  article,
  align,
}: {
  label: string;
  article: BlogArticle["previous"];
  align: "start" | "end";
}) {
  if (!article) return <span />;
  return (
    <a className={`pager-link is-${align}`} href={`/blogs/${article.slug}`}>
      <span>{label}</span>
      <strong>{article.title}</strong>
    </a>
  );
}

export function ArticleView({ article }: { article: BlogArticle }) {
  const showToc = article.toc.length >= 2;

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
              <span aria-current="page">{article.title}</span>
            </nav>
            <p className="journal-meta article-kicker">
              <span>{article.category}</span>
              <time dateTime={article.publishedIso}>{article.dateLabel}</time>
              <span className="article-reading">{article.readingTime} min read</span>
            </p>
            <h1>{article.title}</h1>
            <p className="article-excerpt">{article.excerpt}</p>
          </header>
          <figure className="article-figure">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.imageAlt}
                width={article.imageWidth}
                height={article.imageHeight}
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="journal-fallback" role="img" aria-label={article.imageAlt} />
            )}
          </figure>
          {showToc ? <ArticleToc items={article.toc} /> : null}
          <div className="article-body" dangerouslySetInnerHTML={{ __html: article.contentHtml }} />
        </div>
      </article>
      <div className="shell journal-end">
        <a className="journal-back" href="/blogs">
          Back to Blogs
        </a>
        {article.related.length > 0 ? (
          <section className="journal-related" aria-labelledby="related-heading">
            <h2 id="related-heading">Related articles</h2>
            <ul className="journal-grid">
              {article.related.map((item) => (
                <li key={item.slug}>
                  <ArticleCard article={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <nav className="journal-pager" aria-label="More articles">
          <ArticlePager label="Previous" article={article.previous} align="start" />
          <ArticlePager label="Next" article={article.next} align="end" />
        </nav>
      </div>
      <CounsellingCta />
    </main>
  );
}
