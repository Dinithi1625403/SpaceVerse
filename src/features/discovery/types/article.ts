// Model article identity, optional metadata, and paginated service responses.
export type ArticleId = number;
export interface SpaceArticle {
  id: ArticleId;
  title?: string | null;
  image_url?: string | null;
  url?: string | null;
  summary?: string | null;
  news_site?: string | null;
  published_at?: string | null;
}

export interface PaginatedArticles {
  count: number;
  next: string | null;
  previous: string | null;
  results: SpaceArticle[];
}
