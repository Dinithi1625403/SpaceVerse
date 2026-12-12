// Check response validation, query caching, pagination parameters, and retries.
import { configureStore } from '@reduxjs/toolkit';
import { parseArticle, parseArticles, spaceApi } from './spaceAPI';

function makeStore() {
  return configureStore({
    reducer: { [spaceApi.reducerPath]: spaceApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(spaceApi.middleware),
  });
}
const article = { id: 42, title: 'A space story', summary: null, image_url: null };
const originalFetch = globalThis.fetch;
test('normalizes unexpected metadata and excludes unrelated response fields', () => {
  expect(parseArticle({ id: 42, title: {}, summary: 12, image_url: [], secret: 'discard' })).toEqual({ id: 42, title: null, summary: null, image_url: null });
});
test.each([null, {}, { id: -1 }, { id: 1.5 }, { id: '42' }])('rejects invalid article identity: %p', (value) => {
  expect(() => parseArticle(value)).toThrow('invalid article');
});
test('validates list structure and prevents duplicate list keys', () => {
  expect(() => parseArticles({ count: 1, results: null })).toThrow('invalid article list');
  expect(() => parseArticles({ count: 1, results: [null] })).toThrow('invalid article');
  expect(parseArticles({ count: 2, results: [article, article] }).results).toEqual([article]);
});
beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { globalThis.fetch = originalFetch; jest.clearAllTimers(); jest.useRealTimers(); });

test('fetches pages, caches identical queries and refetches on demand', async () => {
  const fetchMock = jest.fn().mockImplementation(async () => new Response(JSON.stringify({ count: 1, next: null, previous: null, results: [article] }), { status: 200 }));
  globalThis.fetch = fetchMock;
  const store = makeStore();
  const request = store.dispatch(spaceApi.endpoints.getArticles.initiate(0));
  try {
    expect((await request.unwrap()).results).toEqual([article]);
    const duplicate = store.dispatch(spaceApi.endpoints.getArticles.initiate(0));
    await duplicate.unwrap();
    duplicate.unsubscribe();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((fetchMock.mock.calls[0][0] as Request).url).toContain('articles/?limit=10&offset=0');
    await request.refetch().unwrap();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  } finally { request.unsubscribe(); store.dispatch(spaceApi.util.resetApiState()); }
});

test('detail uses numeric ID and can retry after an HTTP error', async () => {
  const fetchMock = jest.fn()
    .mockImplementationOnce(async () => new Response('{}', { status: 503 }))
    .mockImplementationOnce(async () => new Response(JSON.stringify(article), { status: 200 }));
  globalThis.fetch = fetchMock;
  const store = makeStore();
  const request = store.dispatch(spaceApi.endpoints.getArticleById.initiate(42));
  try {
    await expect(request.unwrap()).rejects.toMatchObject({ status: 503 });
    expect(spaceApi.endpoints.getArticleById.select(42)(store.getState()).isError).toBe(true);
    expect(await request.refetch().unwrap()).toEqual(article);
    expect((fetchMock.mock.calls[1][0] as Request).url).toBe('https://api.spaceflightnewsapi.net/v4/articles/42/');
  } finally { request.unsubscribe(); store.dispatch(spaceApi.util.resetApiState()); }
});

test('an empty response is a successful query', async () => {
  globalThis.fetch = jest.fn().mockImplementation(async () => new Response(JSON.stringify({ count: 0, next: null, previous: null, results: [] }), { status: 200 }));
  const store = makeStore();
  const request = store.dispatch(spaceApi.endpoints.getArticles.initiate());
  try { expect((await request.unwrap()).results).toEqual([]); }
  finally { request.unsubscribe(); store.dispatch(spaceApi.util.resetApiState()); }
});

test.each([{ id: 99 }, { id: 42, title: { unexpected: true } }])('detail response identity and metadata are checked: %p', async (response) => {
  globalThis.fetch = jest.fn().mockImplementation(async () => new Response(JSON.stringify(response), { status: 200 }));
  const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const store = makeStore();
  const request = store.dispatch(spaceApi.endpoints.getArticleById.initiate(42));
  try {
    if (response.id !== 42) {
      await expect(request.unwrap()).rejects.toMatchObject({ message: expect.stringContaining('different article') });
      expect(spaceApi.endpoints.getArticleById.select(42)(store.getState()).data).toBeUndefined();
    } else {
      expect(await request.unwrap()).toEqual({ id: 42, title: null });
    }
  } finally { request.unsubscribe(); store.dispatch(spaceApi.util.resetApiState()); log.mockRestore(); }
});
