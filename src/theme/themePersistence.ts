// Queue preference reads and writes to preserve rapid theme changes in order.
import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { restoreTheme, themeHydrationFailed, toggleTheme, setTheme, retryThemeSave, themeSaved, themeSaveFailed, type ThemeState } from './themeSlice';
import { themeStorage, type ThemeStorage } from './themeStorage';
export function createThemePersistence(storage: ThemeStorage = themeStorage) {
  const listener = createListenerMiddleware<{ theme: ThemeState }>();
  let queue: Promise<unknown> = Promise.resolve();
  function enqueue<T>(job: () => Promise<T>) {
    const result = queue.then(job);
    queue = result.catch(() => undefined);
    return result;
  }
  listener.startListening({
    predicate: (_action, current, previous) => current.theme.hydration === 'loading' && current.theme.loadVersion !== previous.theme.loadVersion,
    effect: async (_action, api) => {
      const version = api.getState().theme.loadVersion;
      try { api.dispatch(restoreTheme({ version, mode: await enqueue(() => storage.loadTheme()) })); }
      catch (error) { api.dispatch(themeHydrationFailed({ version, message: error instanceof Error ? error.message : 'Could not restore the theme. Please retry.' })); }
    },
  });
  listener.startListening({
    matcher: isAnyOf(toggleTheme, setTheme, retryThemeSave),
    effect: async (action, api) => {
      const current = api.getState().theme;
      const previous = api.getOriginalState().theme;
      if (current.hydration !== 'ready' || current.revision === current.savedRevision || (current.revision === previous.revision && !retryThemeSave.match(action))) return;
      const { mode, revision } = current;
      try { await enqueue(() => storage.saveTheme(mode)); api.dispatch(themeSaved(revision)); }
      catch (error) { api.dispatch(themeSaveFailed({ revision, message: error instanceof Error ? error.message : 'Could not save the theme. Please retry.' })); }
    },
  });
  return listener;
}
