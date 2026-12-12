import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { ArticleId, PaginatedArticles, SpaceArticle } from '../types/article';

export const ARTICLE_PAGE_SIZE = 10;
export const spaceApi = createApi({
  reducerPath: 'spaceApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://api.spaceflightnewsapi.net/v4/', timeout: 15000 }),
  endpoints: (builder) => ({
    getArticles: builder.query<PaginatedArticles, number | void>({
      query: (offset = 0) => ({ url: 'articles/', params: { limit: ARTICLE_PAGE_SIZE, offset } }),
    }),
    getArticleById: builder.query<SpaceArticle, ArticleId>({
      query: (id) => `articles/${id}/`,
    }),
  }),
});

export const { useGetArticlesQuery, useGetArticleByIdQuery } = spaceApi;
