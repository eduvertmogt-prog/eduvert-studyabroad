"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { TocItem } from "@/lib/blog/types";

function headerLine() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--header-h");
  const parsed = Number.parseFloat(raw);
  return (Number.isFinite(parsed) ? parsed * 16 : 88) + 28;
}

function TocList({ items, active }: { items: TocItem[]; active: string }) {
  return (
    <ol className="toc-list">
      {items.map((item) => (
        <li key={item.id} className={`is-h${item.level}`}>
          <a
            href={`#${item.id}`}
            aria-current={item.id === active ? "location" : undefined}
            title={item.text}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function ArticleToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const railRef = useRef<HTMLElement>(null);
  const labelId = useId();

  useEffect(() => {
    const nodes = items
      .map((item) => document.getElementById(item.id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;

    const visible = new Set<string>();

    const choose = () => {
      const inView = items.filter((item) => visible.has(item.id));
      if (inView.length) {
        setActive(inView[inView.length - 1].id);
        return;
      }
      const line = headerLine();
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const node = document.getElementById(item.id);
        if (!node) continue;
        if (node.getBoundingClientRect().top <= line) current = item.id;
      }
      if (current) setActive(current);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        choose();
      },
      { rootMargin: `-${headerLine()}px 0px -62% 0px`, threshold: 0 },
    );

    for (const node of nodes) observer.observe(node);
    choose();
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !active) return;
    const link = rail.querySelector<HTMLElement>(`a[href="#${CSS.escape(active)}"]`);
    if (!link) return;
    const railTop = rail.getBoundingClientRect().top;
    const linkTop = link.getBoundingClientRect().top - railTop;
    const padding = 8;
    if (linkTop < padding) {
      rail.scrollTop += linkTop - padding;
    } else if (linkTop + link.offsetHeight > rail.clientHeight - padding) {
      rail.scrollTop += linkTop + link.offsetHeight - rail.clientHeight + padding;
    }
  }, [active]);

  const current = items.find((item) => item.id === active);
  const showCurrent = Boolean(current && active !== items[0]?.id);

  return (
    <div className="article-toc">
      <details className="toc toc-mobile">
        <summary>
          <span className="toc-summary-label">In this article</span>
          {showCurrent ? <span className="toc-summary-current">{current?.text}</span> : null}
        </summary>
        <TocList items={items} active={active} />
      </details>
      <nav ref={railRef} className="toc toc-desktop" aria-labelledby={labelId}>
        <p className="toc-label" id={labelId}>
          In this article
        </p>
        <TocList items={items} active={active} />
      </nav>
    </div>
  );
}
