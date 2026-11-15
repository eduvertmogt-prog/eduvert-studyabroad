import type { BlogSummary } from "@/lib/blog/types";

export function ArticleCard({ article, priority = false }: { article: BlogSummary; priority?: boolean }) {
  const href = `/blogs/${article.slug}`;
  return (
    <article className="journal-card">
      <a className="journal-card-link" href={href}>
        <div className="journal-card-media">
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.imageAlt}
              width={article.imageWidth}
              height={article.imageHeight}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
            />
          ) : (
            <div className="journal-fallback" role="img" aria-label={article.imageAlt} />
          )}
        </div>
        <p className="journal-meta">
          <span>{article.category}</span>
          <time dateTime={article.publishedIso}>{article.dateLabel}</time>
        </p>
        <h2>{article.title}</h2>
        <p className="journal-card-excerpt">{article.excerpt}</p>
        <span className="journal-read">
          Read Article <span aria-hidden="true">→</span>
        </span>
      </a>
    </article>
  );
}
