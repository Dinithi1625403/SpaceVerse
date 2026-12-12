// Exercise queued saves, stale hydration results, and recoverable persistence errors.
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearAuthenticatedUser, setAuthenticatedUser } from '../../auth/authSlice';
import type { SpaceArticle } from '../../discovery/types/article';
import favouritesReducer, { toggleFavourite, requestFavouritesHydration, retryFavouritesSave } from '../favouritesSlice';
import { createFavouritesPersistence } from './favouritesPersistence';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() },
}));
const user = { id: 1, username: 'emilys', firstName: 'Emily' };
const article = { id: 42, title: 'Space discovery' };
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}
function setup() {
  const storage = {
    load: jest.fn<Promise<SpaceArticle[]>, [number]>().mockResolvedValue([]),
    save: jest.fn<Promise<void>, [number, SpaceArticle[]]>().mockResolvedValue(),
  };
  const listener = createFavouritesPersistence(storage);
  const store = configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),
  });
  function until(predicate: (state: ReturnType<typeof store.getState>['favourites']) => boolean) {
    if (predicate(store.getState().favourites)) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const unsubscribe = store.subscribe(() => {
        if (predicate(store.getState().favourites)) { unsubscribe(); resolve(); }
      });
    });
  }
  return { storage, store, until };
}

test('does not write initial empty state or permit edits before hydration', async () => {
  const { storage, store, until } = setup();
  const read = deferred<SpaceArticle[]>();
  storage.load.mockReturnValueOnce(read.promise);
  expect(storage.load).not.toHaveBeenCalled();
  store.dispatch(setAuthenticatedUser(user));
  store.dispatch(toggleFavourite({ id: 99 }));
  expect(store.getState().favourites.articles).toEqual([]);
  expect(storage.save).not.toHaveBeenCalled();
  read.resolve([article]);
  await until((state) => state.hydration === 'ready');
  expect(store.getState().favourites.articles).toEqual([article]);
  expect(storage.save).not.toHaveBeenCalled();
});

test('rapid toggles serialize immutable snapshots and persist the final collection', async () => {
  const { storage, store, until } = setup();
  store.dispatch(setAuthenticatedUser(user));
  await until((state) => state.hydration === 'ready');
  const firstWrite = deferred<void>();
  const writeStarted = deferred<void>();
  storage.save.mockImplementationOnce(() => { writeStarted.resolve(); return firstWrite.promise; });
  store.dispatch(toggleFavourite(article));
  await writeStarted.promise;
  store.dispatch(toggleFavourite(article));
  store.dispatch(toggleFavourite({ id: 99 }));
  expect(storage.save).toHaveBeenCalledTimes(1);
  expect(storage.save.mock.calls[0]).toEqual([1, [article]]);
  firstWrite.resolve();
  await until((state) => state.savedRevision === 3);
  expect(storage.save.mock.calls).toEqual([[1, [article]], [1, []], [1, [{ id: 99 }]]]);
  expect(store.getState().favourites.articles).toEqual([{ id: 99 }]);
});

test('delayed A -> B -> A hydration cannot restore an obsolete session', async () => {
  const { storage, store, until } = setup();
  const oldRead = deferred<SpaceArticle[]>();
  const finalRead = deferred<SpaceArticle[]>();
  const finalStarted = deferred<void>();
  storage.load.mockReturnValueOnce(oldRead.promise).mockResolvedValueOnce([{ id: 200 }])
    .mockImplementationOnce(() => { finalStarted.resolve(); return finalRead.promise; });
  store.dispatch(setAuthenticatedUser(user));
  store.dispatch(setAuthenticatedUser({ ...user, id: 2 }));
  store.dispatch(setAuthenticatedUser(user));
  oldRead.resolve([article]);
  await finalStarted.promise;
  expect(store.getState().favourites).toMatchObject({ userId: 1, articles: [], hydration: 'loading' });
  finalRead.resolve([{ id: 100 }]);
  await until((state) => state.hydration === 'ready');
  expect(store.getState().favourites.articles).toEqual([{ id: 100 }]);
  expect(storage.load.mock.calls).toEqual([[1], [2], [1]]);
});

test('logout clears memory; relogin waits for pending writes and restores the same account', async () => {
  const { storage, store, until } = setup();
  const disk = new Map<number, SpaceArticle[]>();
  storage.load.mockImplementation(async (id) => disk.get(id) ?? []);
  const write = deferred<void>();
  const started = deferred<void>();
  storage.save.mockImplementation(async (id, articles) => { started.resolve(); await write.promise; disk.set(id, articles); });
  store.dispatch(setAuthenticatedUser(user));
  await until((state) => state.hydration === 'ready');
  store.dispatch(toggleFavourite(article));
  await started.promise;
  store.dispatch(clearAuthenticatedUser());
  expect(store.getState().favourites.articles).toEqual([]);
  store.dispatch(setAuthenticatedUser(user));
  expect(storage.load).toHaveBeenCalledTimes(1);
  write.resolve();
  await until((state) => state.hydration === 'ready');
  expect(store.getState().favourites.articles).toEqual([article]);
  store.dispatch(setAuthenticatedUser({ ...user, id: 2 }));
  expect(store.getState().favourites.articles).toEqual([]);
  await until((state) => state.hydration === 'ready');
  expect(store.getState().favourites.articles).toEqual([]);
  expect(disk.get(1)).toEqual([article]);
});

test('read errors preserve stored data, block edits and support retry', async () => {
  const { storage, store, until } = setup();
  storage.load.mockRejectedValueOnce(new Error('Read failed')).mockResolvedValueOnce([article]);
  store.dispatch(setAuthenticatedUser(user));
  await until((state) => state.hydration === 'error');
  expect(store.getState().favourites.readError).toBe('Read failed');
  store.dispatch(toggleFavourite({ id: 99 }));
  expect(storage.save).not.toHaveBeenCalled();
  store.dispatch(requestFavouritesHydration());
  await until((state) => state.hydration === 'ready');
  expect(store.getState().favourites.articles).toEqual([article]);
});

test('write failure remains visible and retry saves the current snapshot', async () => {
  const { storage, store, until } = setup();
  storage.save.mockRejectedValueOnce(new Error('Disk full')).mockResolvedValueOnce();
  store.dispatch(setAuthenticatedUser(user));
  await until((state) => state.hydration === 'ready');
  store.dispatch(toggleFavourite(article));
  await until((state) => state.writeError !== null);
  expect(store.getState().favourites.articles).toEqual([article]);
  expect(store.getState().favourites.savedRevision).toBe(0);
  store.dispatch(retryFavouritesSave());
  await until((state) => state.savedRevision === 1);
  expect(store.getState().favourites.writeError).toBeNull();
  expect(storage.save.mock.calls).toEqual([[1, [article]], [1, [article]]]);
});

test('a pending write stays bound to its original account after switching users', async () => {
  const { storage, store, until } = setup();
  store.dispatch(setAuthenticatedUser(user));
  await until((state) => state.hydration === 'ready');
  const write = deferred<void>();
  storage.save.mockReturnValueOnce(write.promise);
  store.dispatch(toggleFavourite(article));
  store.dispatch(setAuthenticatedUser({ ...user, id: 2 }));
  write.resolve();
  await until((state) => state.hydration === 'ready');
  expect(storage.save.mock.calls[0]).toEqual([1, [article]]);
  expect(store.getState().favourites).toMatchObject({ userId: 2, articles: [], revision: 0, savedRevision: 0 });
});
