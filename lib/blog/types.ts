export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3 | 4;
};

export type BlogSummary = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  dateLabel: string;
  publishedIso: string;
  modifiedIso: string;
  imageUrl: string | null;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  readingTime: number;
};

export type BlogArticle = BlogSummary & {
  contentHtml: string;
  toc: TocItem[];
  related: BlogSummary[];
  previous: BlogSummary | null;
  next: BlogSummary | null;
};
