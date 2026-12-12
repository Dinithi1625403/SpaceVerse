// Coordinate account hydration and ordered saves of favourite article snapshots.
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import type { AuthState } from '../../auth/authSlice';
import {
  addFavourite, removeFavourite, toggleFavourite, retryFavouritesSave,
  restoreFavourites, favouritesHydrationFailed, favouritesSaved, favouritesSaveFailed,
  type FavouritesState,
} from '../favouritesSlice';
import { favouritesStorage, type FavouritesStorage } from './favouritesStorage';

type PersistenceState = { auth: AuthState; favourites: FavouritesState };
export function createFavouritesPersistence(storage: FavouritesStorage = favouritesStorage) {
  const listener = createListenerMiddleware<PersistenceState>();
  // Queue reads too: logging back into A must wait for A's earlier writes.
  // Each job captures its account key and immutable Redux snapshot before awaiting.
  let queue: Promise<unknown> = Promise.resolve();
  function enqueue<T>(job: () => Promise<T>): Promise<T> {
    const result = queue.then(job);
    queue = result.catch(() => undefined);
    return result;
  }

  listener.startListening({
    predicate: (_action, current, previous) => current.favourites.hydration === 'loading' && current.favourites.version !== previous.favourites.version,
    effect: async (_action, api) => {
      const { userId, version } = api.getState().favourites;
      if (userId === null) return;
      try {
        const articles = await enqueue(() => storage.load(userId));
        api.dispatch(restoreFavourites({ userId, version, articles }));
      } catch (error) {
        api.dispatch(favouritesHydrationFailed({ userId, version, message: error instanceof Error ? error.message : 'Could not restore favourites. Please retry.' }));
      }
    },
  });

  listener.startListening({
    matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite, retryFavouritesSave),
    effect: async (action, api) => {
      const current = api.getState().favourites;
      const previous = api.getOriginalState().favourites;
      const { userId, version, revision, savedRevision, articles, hydration } = current;
      if (userId === null || hydration !== 'ready' || revision === savedRevision) return;
      if (articles === previous.articles && !retryFavouritesSave.match(action)) return;
      try {
        await enqueue(() => storage.save(userId, articles));
        api.dispatch(favouritesSaved({ userId, version, revision }));
      } catch (error) {
        api.dispatch(favouritesSaveFailed({ userId, version, revision, message: error instanceof Error ? error.message : 'Could not save favourites. Please retry.' }));
      }
    },
  });
  return listener;
}
