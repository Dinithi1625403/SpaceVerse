// Verify a fresh store restores favourites from persisted JSON metadata.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setAuthenticatedUser } from '../../auth/authSlice';
import favouritesReducer, { toggleFavourite } from '../favouritesSlice';
import { createFavouritesPersistence } from './favouritesPersistence';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() },
}));
function makeStore() {
  const listener = createFavouritesPersistence();
  return configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),
  });
}
function until(store: ReturnType<typeof makeStore>, predicate: () => boolean) {
  if (predicate()) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const unsubscribe = store.subscribe(() => {
      if (predicate()) { unsubscribe(); resolve(); }
    });
  });
}

test('fresh application store restores account metadata through JSON storage after restart', async () => {
  const disk = new Map<string, string>();
  jest.mocked(AsyncStorage.getItem).mockImplementation(async (key) => disk.get(key) ?? null);
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => { disk.set(key, value); });
  const user = { id: 1, username: 'emilys', firstName: 'Emily' };
  const article = { id: 42, title: 'Saved across restarts', news_site: 'Science Desk', image_url: null };
  const first = makeStore();
  first.dispatch(setAuthenticatedUser(user));
  await until(first, () => first.getState().favourites.hydration === 'ready');
  first.dispatch(toggleFavourite(article));
  await until(first, () => first.getState().favourites.savedRevision === 1);
  expect(JSON.parse(disk.get('@orbit/favourites/1') ?? 'null')).toEqual([article]);

  // A genuinely new Redux store has no in-memory favourites or query cache.
  const restarted = makeStore();
  expect(restarted.getState().favourites.articles).toEqual([]);
  restarted.dispatch(setAuthenticatedUser(user));
  await until(restarted, () => restarted.getState().favourites.hydration === 'ready');
  expect(restarted.getState().favourites.articles).toEqual([article]);

  const otherAccount = makeStore();
  otherAccount.dispatch(setAuthenticatedUser({ ...user, id: 2 }));
  await until(otherAccount, () => otherAccount.getState().favourites.hydration === 'ready');
  expect(otherAccount.getState().favourites.articles).toEqual([]);
});
