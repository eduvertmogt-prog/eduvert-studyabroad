"use client";

import { useEffect, useMemo, useState } from "react";
import { ArticleCard } from "./article-card";
import type { BlogSummary } from "@/lib/blog/types";

const PAGE_SIZE = 9;

function countLabel(count: number) {
  return count === 1 ? "1 article" : `${count} articles`;
}

export function BlogListing({ posts }: { posts: BlogSummary[] }) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const normalised = query.trim().toLowerCase();

  useEffect(() => {
    setShown(PAGE_SIZE);
  }, [normalised]);

  const filtered = useMemo(() => {
    if (!normalised) return posts;
    return posts.filter((post) => {
      const haystack = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
      return haystack.includes(normalised);
    });
  }, [posts, normalised]);

  const searching = normalised.length > 0;
  const featured = searching ? null : (posts[0] ?? null);
  const gridSource = searching ? filtered : posts.slice(1);
  const visible = gridSource.slice(0, shown);
  const remaining = gridSource.length - visible.length;

  return (
    <main id="content" className="journal">
      <header className="journal-hero">
        <div className="shell">
          <p className="eyebrow">The Eduvert Journal</p>
          <div className="journal-hero-layout">
            <div>
              <h1>Knowledge for Your Next Big Move.</h1>
              <p className="journal-lede">
                Guides from Eduvert on where to study, how to apply, and what to weigh before you make your next move.
              </p>
            </div>
            <form className="journal-search" role="search" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="journal-search">Search</label>
              <div className="journal-search-row">
                <input
                  id="journal-search"
                  type="search"
                  value={query}
                  placeholder="Title, topic, or excerpt"
                  autoComplete="off"
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query ? (
                  <button type="button" onClick={() => setQuery("")}>
                    Clear
                  </button>
                ) : null}
              </div>
            </form>
          </div>
          <p className="journal-count" aria-live="polite">
            {countLabel(filtered.length)}
          </p>
        </div>
      </header>

      {featured ? (
        <section className="journal-feature" aria-label="Featured article">
          <div className="shell">
            <a className="journal-feature-link" href={`/blogs/${featured.slug}`}>
              <div className="journal-feature-media">
                {featured.imageUrl ? (
                  <img
                    src={featured.imageUrl}
                    alt={featured.imageAlt}
                    width={featured.imageWidth}
                    height={featured.imageHeight}
                    fetchPriority="high"
                    decoding="async"
                  />
                ) : (
                  <div className="journal-fallback" role="img" aria-label={featured.imageAlt} />
                )}
              </div>
              <div className="journal-feature-copy">
                <p className="journal-meta">
                  <span>{featured.category}</span>
                  <time dateTime={featured.publishedIso}>{featured.dateLabel}</time>
                </p>
                <h2>{featured.title}</h2>
                <p>{featured.excerpt}</p>
                <span className="journal-read">
                  Read Article <span aria-hidden="true">→</span>
                </span>
              </div>
            </a>
          </div>
        </section>
      ) : null}

      <section className="journal-list" aria-label="Articles">
        <div className="shell">
          {visible.length === 0 ? (
            <div className="journal-empty">
              <p>No articles match “{query.trim()}”.</p>
              <button type="button" className="btn btn-secondary" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          ) : (
            <ul className="journal-grid">
              {visible.map((article) => (
                <li key={article.slug}>
                  <ArticleCard article={article} />
                </li>
              ))}
            </ul>
          )}
          {remaining > 0 ? (
            <div className="journal-more">
              <button type="button" className="btn btn-secondary" onClick={() => setShown((count) => count + PAGE_SIZE)}>
                Load more
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
