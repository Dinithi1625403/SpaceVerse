import { configureStore } from '@reduxjs/toolkit';
import { spaceApi } from './spaceAPI';

function makeStore() {
  return configureStore({
    reducer: { [spaceApi.reducerPath]: spaceApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(spaceApi.middleware),
  });
}
const article = { id: 42, title: 'A space story', summary: null, image_url: null };
const originalFetch = globalThis.fetch;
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
