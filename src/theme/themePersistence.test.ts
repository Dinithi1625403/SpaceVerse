// Exercise ordered theme saves, hydration failures, and retries through Redux listeners.
import { configureStore } from '@reduxjs/toolkit';
import reducer, { requestThemeHydration, toggleTheme, retryThemeSave, type ThemeState } from './themeSlice';
import { createThemePersistence } from './themePersistence';
import type { ThemeMode } from './colors';
import { clearAuthenticatedUser } from '../features/auth/authSlice';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() } }));
function deferred<T>() { let resolve!: (value: T) => void; const promise = new Promise<T>((done) => { resolve = done; }); return { promise, resolve }; }
function setup() {
  const storage = { loadTheme: jest.fn<Promise<ThemeMode>, []>().mockResolvedValue('dark'), saveTheme: jest.fn<Promise<void>, [ThemeMode]>().mockResolvedValue() };
  const listener = createThemePersistence(storage);
  const store = configureStore({ reducer: { theme: reducer }, middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware) });
  function until(predicate: (state: ThemeState) => boolean) {
    if (predicate(store.getState().theme)) return Promise.resolve();
    return new Promise<void>((resolve) => { const unsubscribe = store.subscribe(() => { if (predicate(store.getState().theme)) { unsubscribe(); resolve(); } }); });
  }
  async function hydrate() { store.dispatch(requestThemeHydration()); await until((state) => state.bootstrapped); }
  return { store, storage, until, hydrate };
}

test('saved light mode hydrates before interaction without writing default dark', async () => {
  const app = setup(); const read = deferred<ThemeMode>(); app.storage.loadTheme.mockReturnValueOnce(read.promise);
  app.store.dispatch(requestThemeHydration()); app.store.dispatch(toggleTheme());
  expect(app.store.getState().theme.bootstrapped).toBe(false);
  expect(app.storage.saveTheme).not.toHaveBeenCalled();
  read.resolve('light'); await app.until((state) => state.bootstrapped);
  expect(app.store.getState().theme.mode).toBe('light');
  expect(app.storage.saveTheme).not.toHaveBeenCalled();
});

test('rapid toggles queue in order and leave the final mode persisted', async () => {
  const app = setup(); await app.hydrate(); const write = deferred<void>(); const started = deferred<void>();
  app.storage.saveTheme.mockImplementationOnce(() => { started.resolve(); return write.promise; });
  app.store.dispatch(toggleTheme()); await started.promise;
  app.store.dispatch(toggleTheme()); app.store.dispatch(toggleTheme());
  expect(app.storage.saveTheme).toHaveBeenCalledTimes(1);
  write.resolve(); await app.until((state) => state.savedRevision === 3);
  expect(app.storage.saveTheme.mock.calls).toEqual([['light'], ['dark'], ['light']]);
  expect(app.store.getState().theme.mode).toBe('light');
});

test('read failure does not block the app; retry restores the preference without remounting the gate', async () => {
  const app = setup(); app.storage.loadTheme.mockRejectedValueOnce(new Error('Read failed')).mockResolvedValueOnce('light');
  await app.hydrate(); expect(app.store.getState().theme).toMatchObject({ mode: 'dark', bootstrapped: true, readError: 'Read failed' });
  app.store.dispatch(requestThemeHydration());
  expect(app.store.getState().theme.bootstrapped).toBe(true);
  await app.until((state) => state.hydration === 'ready');
  expect(app.store.getState().theme.mode).toBe('light');
});

test('write failure keeps the selected mode active and retry saves the latest choice', async () => {
  const app = setup(); await app.hydrate(); app.storage.saveTheme.mockRejectedValueOnce(new Error('Write failed'));
  app.store.dispatch(toggleTheme()); await app.until((state) => !!state.writeError);
  expect(app.store.getState().theme.mode).toBe('light');
  app.store.dispatch(retryThemeSave()); await app.until((state) => state.savedRevision === 1);
  expect(app.store.getState().theme.writeError).toBeNull();
  expect(app.storage.saveTheme.mock.calls).toEqual([['light'], ['light']]);
});

test('logout preserves active and persisted theme preference', async () => {
  const app = setup(); await app.hydrate(); app.store.dispatch(toggleTheme());
  await app.until((state) => state.savedRevision === 1);
  app.store.dispatch(clearAuthenticatedUser());
  expect(app.store.getState().theme.mode).toBe('light');
  expect(app.storage.saveTheme.mock.calls).toEqual([['light']]);
});

test('user can choose a new theme after failed read instead of waiting for storage recovery', async () => {
  const app = setup(); app.storage.loadTheme.mockRejectedValueOnce(new Error('Read failed')); await app.hydrate();
  app.store.dispatch(toggleTheme()); await app.until((state) => state.savedRevision === 1);
  expect(app.store.getState().theme).toMatchObject({ mode: 'light', readError: null, writeError: null });
});
