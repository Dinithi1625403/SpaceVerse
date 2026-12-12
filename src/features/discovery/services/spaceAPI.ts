// Validate news responses before exposing paginated articles through RTK Query.
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { ArticleId, PaginatedArticles, SpaceArticle } from '../types/article';

export const ARTICLE_PAGE_SIZE = 10;
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function parseArticle(value: unknown): SpaceArticle {
  if (!record(value) || typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id <= 0) {
    throw new Error('The news service returned an invalid article. Please retry.');
  }
  const article: SpaceArticle = { id: value.id };
  for (const field of ['title', 'summary', 'image_url', 'url', 'news_site', 'published_at'] as const) {
    if (field in value) article[field] = typeof value[field] === 'string' ? value[field] : null;
  }
  return article;
}
export function parseArticles(value: unknown): PaginatedArticles {
  if (!record(value) || !Array.isArray(value.results) || typeof value.count !== 'number' || !Number.isSafeInteger(value.count) || value.count < 0) {
    throw new Error('The news service returned an invalid article list. Please retry.');
  }
  const results = value.results.map(parseArticle).filter((article, index, articles) => articles.findIndex((item) => item.id === article.id) === index);
  return { count: value.count, next: typeof value.next === 'string' ? value.next : null, previous: typeof value.previous === 'string' ? value.previous : null, results };
}
export const spaceApi = createApi({
  reducerPath: 'spaceApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://api.spaceflightnewsapi.net/v4/', timeout: 15000 }),
  endpoints: (builder) => ({
    getArticles: builder.query<PaginatedArticles, number | void>({
      query: (offset = 0) => ({ url: 'articles/', params: { limit: ARTICLE_PAGE_SIZE, offset } }),
      transformResponse: parseArticles,
    }),
    getArticleById: builder.query<SpaceArticle, ArticleId>({
      query: (id) => `articles/${id}/`,
      transformResponse: (value: unknown, _meta, id) => {
        const article = parseArticle(value);
        if (article.id !== id) throw new Error('The news service returned a different article. Please retry.');
        return article;
      },
    }),
  }),
});

export const { useGetArticlesQuery, useGetArticleByIdQuery } = spaceApi;
