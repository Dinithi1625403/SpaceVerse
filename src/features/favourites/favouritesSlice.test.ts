// Check favourite edits, hydration guards, and rejection of stale account results.
import reducer, {
  addFavourite, removeFavourite, toggleFavourite, restoreFavourites,
  clearActiveFavourites, requestFavouritesHydration, favouritesSaved,
  selectAllFavourites, selectIsFavourite, selectFavouritesCount, selectFavouritesReady,
} from './favouritesSlice';
import { setAuthenticatedUser, clearAuthenticatedUser } from '../auth/authSlice';

const user = { id: 1, username: 'emilys', firstName: 'Emily' };
const article = { id: 42, title: 'Space discovery' };
function hydrated() {
  const loading = reducer(undefined, setAuthenticatedUser(user));
  return reducer(loading, restoreFavourites({ userId: user.id, version: loading.version, articles: [] }));
}

test('starts empty and does not allow edits before hydration', () => {
  const initial = reducer(undefined, { type: 'init' });
  expect(initial).toMatchObject({ userId: null, articles: [], hydration: 'idle' });
  expect(reducer(initial, toggleFavourite(article))).toEqual(initial);
  const loading = reducer(initial, setAuthenticatedUser(user));
  expect(reducer(loading, addFavourite(article))).toEqual(loading);
});

test('adds metadata without duplicates and exposes stable selectors', () => {
  const initial = hydrated();
  const saved = reducer(initial, addFavourite(article));
  expect(saved.articles).toEqual([article]);
  expect(initial.articles).toEqual([]);
  expect(reducer(saved, addFavourite(article))).toBe(saved);
  const root = { favourites: saved };
  expect(selectAllFavourites(root)).toBe(saved.articles);
  expect(selectFavouritesCount(root)).toBe(1);
  expect(selectIsFavourite(root, 42)).toBe(true);
  expect(selectFavouritesReady(root)).toBe(true);
});

test('removes and toggles favourites', () => {
  const saved = reducer(hydrated(), toggleFavourite(article));
  expect(reducer(saved, removeFavourite(42)).articles).toEqual([]);
  expect(reducer(saved, toggleFavourite(article)).articles).toEqual([]);
  expect(reducer(saved, removeFavourite(999))).toBe(saved);
});

test('restores deduplicated metadata without marking it dirty', () => {
  const loading = reducer(undefined, setAuthenticatedUser(user));
  const restored = reducer(loading, restoreFavourites({ userId: 1, version: loading.version, articles: [article, article] }));
  expect(restored.articles).toEqual([article]);
  expect(restored.revision).toBe(restored.savedRevision);
  expect(restored.hydration).toBe('ready');
});

test('clears memory on logout and account switch and rejects stale restore/save results', () => {
  const saved = reducer(hydrated(), addFavourite(article));
  expect(reducer(saved, clearActiveFavourites()).articles).toEqual([]);
  expect(reducer(saved, clearAuthenticatedUser()).userId).toBeNull();
  const switched = reducer(saved, setAuthenticatedUser({ ...user, id: 2 }));
  expect(switched.articles).toEqual([]);
  expect(switched.hydration).toBe('loading');
  expect(reducer(switched, restoreFavourites({ userId: 1, version: saved.version, articles: [article] }))).toBe(switched);
  expect(reducer(switched, favouritesSaved({ userId: 1, version: saved.version, revision: 1 }))).toBe(switched);
});

test('same account profile updates preserve favourites; retry invalidates older requests', () => {
  const saved = reducer(hydrated(), addFavourite(article));
  expect(reducer(saved, setAuthenticatedUser({ ...user, firstName: 'Updated' })).articles).toEqual([article]);
  const loading = reducer(undefined, setAuthenticatedUser(user));
  const retrying = reducer(loading, requestFavouritesHydration());
  expect(retrying.version).toBeGreaterThan(loading.version);
  expect(reducer(retrying, restoreFavourites({ userId: 1, version: loading.version, articles: [article] }))).toBe(retrying);
});
