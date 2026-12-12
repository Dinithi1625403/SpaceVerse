import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearAuthenticatedUser, setAuthenticatedUser } from '../../auth/authSlice';
import favouritesReducer, { restoreFavourites, removeFavourite, addFavourite } from '../../favourites/favouritesSlice';
import journalReducer, { requestJournalHydration } from '../journalSlice';
import { selectJournalEntry, selectPersonalNote, selectPhotoCount, selectHasPersonalContent } from '../selectors';
import { type JournalEntries, type JournalRootState } from '../types';
import { changeJournal } from './journalActions';
import { createJournalServices } from './journalServices';
import { createJournalPersistence } from './journalPersistence';
import type { JournalStorage } from './journalStorage';
import type { PhotoStorage } from './photoStorage';
import type { PhotoPicker } from './photoPicker';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() } }));
jest.mock('expo-image-picker', () => ({}));
jest.mock('expo-file-system', () => ({}));
const user = { id: 1, username: 'emilys', firstName: 'Emily' };
const article = { id: 42, title: 'Space discovery' };
const photo = { id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: '2026-12-12T10:00:00Z' };
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}
function setup(disk = new Map<number, JournalEntries>()) {
  const storage = {
    load: jest.fn<ReturnType<JournalStorage['load']>, Parameters<JournalStorage['load']>>().mockImplementation(async (id) => disk.get(id) ?? {}),
    save: jest.fn<ReturnType<JournalStorage['save']>, Parameters<JournalStorage['save']>>().mockImplementation(async (id, entries) => { disk.set(id, entries); }),
  };
  const photos = {
    copy: jest.fn<ReturnType<PhotoStorage['copy']>, Parameters<PhotoStorage['copy']>>().mockResolvedValue(photo),
    remove: jest.fn<ReturnType<PhotoStorage['remove']>, Parameters<PhotoStorage['remove']>>().mockResolvedValue(),
    cleanup: jest.fn<ReturnType<PhotoStorage['cleanup']>, Parameters<PhotoStorage['cleanup']>>().mockResolvedValue(),
  };
  const picker = { pick: jest.fn<ReturnType<PhotoPicker['pick']>, Parameters<PhotoPicker['pick']>>().mockResolvedValue({ uri: 'file:///cache/a.jpg', extension: 'jpg' }) };
  const services = createJournalServices(storage, photos, picker);
  const listener = createJournalPersistence(services);
  const store = configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer, journal: journalReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: { journal: services } } }).prepend(listener.middleware),
  });
  function until(predicate: (state: JournalRootState) => boolean) {
    if (predicate(store.getState())) return Promise.resolve();
    return new Promise<void>((resolve) => {
      const unsubscribe = store.subscribe(() => { if (predicate(store.getState())) { unsubscribe(); resolve(); } });
    });
  }
  function identify(id = 1) {
    store.dispatch(setAuthenticatedUser({ ...user, id }));
    const favourites = store.getState().favourites;
    store.dispatch(restoreFavourites({ userId: id, version: favourites.version, articles: [article, { id: 99 }] }));
  }
  async function login(id = 1) { identify(id); await until((state) => state.journal.hydration === 'ready'); }
  function target(articleId = 42) { const state = store.getState().journal; return { userId: state.userId ?? 0, version: state.version, articleId }; }
  return { store, storage, photos, picker, disk, until, identify, login, target };
}

test('hydration never overwrites stored notes and blocks early edits', async () => {
  const app = setup();
  const read = deferred<JournalEntries>();
  app.storage.load.mockReturnValueOnce(read.promise);
  app.identify();
  const rejected = await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Too early' }));
  expect(changeJournal.rejected.match(rejected)).toBe(true);
  expect(app.storage.save).not.toHaveBeenCalled();
  read.resolve({});
  await app.until((state) => state.journal.hydration === 'ready');
  expect(app.storage.save).not.toHaveBeenCalled();
});

test('creates, updates and deletes notes without affecting another article', async () => {
  const app = setup(); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: '  First thought  ' })).unwrap();
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('First thought');
  await app.store.dispatch(changeJournal({ ...app.target(99), kind: 'saveNote', note: 'Other article' })).unwrap();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Updated thought' })).unwrap();
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Updated thought');
  expect(selectPersonalNote(app.store.getState(), 99)).toBe('Other article');
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'deleteNote' })).unwrap();
  expect(selectJournalEntry(app.store.getState(), 42)).toBeUndefined();
  expect(selectPersonalNote(app.store.getState(), 99)).toBe('Other article');
});

test('does not publish a saved note before the storage promise succeeds; blocks rapid duplicate operations', async () => {
  const app = setup(); await app.login();
  const saved = deferred<void>(); const started = deferred<void>();
  app.storage.save.mockImplementationOnce(() => { started.resolve(); return saved.promise; });
  const operation = app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Durable first' }));
  await started.promise;
  expect(app.store.getState().journal.busy).toBe(true);
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('');
  const duplicate = await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Repeated tap' }));
  expect(changeJournal.rejected.match(duplicate)).toBe(true);
  expect(app.storage.save).toHaveBeenCalledTimes(1);
  saved.resolve(); await operation.unwrap();
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Durable first');
});

test('failed metadata write leaves previous note intact and permits retry', async () => {
  const app = setup(); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Original' })).unwrap();
  app.storage.save.mockRejectedValueOnce(new Error('Disk full'));
  await expect(app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'New draft' })).unwrap()).rejects.toMatchObject({ message: 'Disk full' });
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Original');
  expect(app.store.getState().journal.error).toBe('Disk full');
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'New draft' })).unwrap();
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('New draft');
});

test('canceling selection creates no file or journal metadata', async () => {
  const app = setup(); await app.login(); app.picker.pick.mockResolvedValueOnce(null);
  const result = await app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap();
  expect(result.canceled).toBe(true);
  expect(app.photos.copy).not.toHaveBeenCalled();
  expect(app.storage.save).not.toHaveBeenCalled();
});

test('attaches photos, preserves note and persists removal before cleanup', async () => {
  const app = setup(); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Keep my note' })).unwrap();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'camera' })).unwrap();
  expect(selectPhotoCount(app.store.getState(), 42)).toBe(1);
  expect(selectHasPersonalContent(app.store.getState(), 42)).toBe(true);
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Keep my note');
  app.photos.cleanup.mockClear();
  app.storage.save.mockImplementationOnce(async (_id, entries) => {
    expect(entries[42].photos).toEqual([]);
    expect(app.photos.cleanup).not.toHaveBeenCalled();
  });
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'removePhoto', photoId: photo.id })).unwrap();
  expect(app.photos.cleanup).toHaveBeenCalledWith(1, expect.objectContaining({ 42: expect.objectContaining({ note: 'Keep my note', photos: [] }) }));
});

test('metadata failure after copy removes the unused file and does not publish an attachment', async () => {
  const app = setup(); await app.login(); app.storage.save.mockRejectedValueOnce(new Error('Storage failed'));
  await expect(app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap()).rejects.toMatchObject({ message: 'Storage failed' });
  expect(app.photos.remove).toHaveBeenCalledWith(1, 42, photo);
  expect(selectPhotoCount(app.store.getState(), 42)).toBe(0);
});

test('failed photo removal metadata write keeps the saved photo and avoids deletion', async () => {
  const app = setup(); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap();
  app.photos.cleanup.mockClear(); app.storage.save.mockRejectedValueOnce(new Error('Storage failed'));
  await expect(app.store.dispatch(changeJournal({ ...app.target(), kind: 'removePhoto', photoId: photo.id })).unwrap()).rejects.toBeDefined();
  expect(selectPhotoCount(app.store.getState(), 42)).toBe(1);
  expect(app.photos.cleanup).not.toHaveBeenCalled();
});

test('cleanup failure after commit warns without losing saved metadata', async () => {
  const app = setup(); await app.login();
  app.photos.cleanup.mockRejectedValueOnce(new Error('Cannot delete'));
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Saved safely' })).unwrap();
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Saved safely');
  expect(app.store.getState().journal.warning).toContain('cleaned up');
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'cleanup' })).unwrap();
  expect(app.store.getState().journal.warning).toBeNull();
});

test('an outstanding picker cannot attach a photo to a new account', async () => {
  const app = setup(); await app.login();
  const selection = deferred<Awaited<ReturnType<PhotoPicker['pick']>>>(); const opened = deferred<void>();
  app.picker.pick.mockImplementationOnce(() => { opened.resolve(); return selection.promise; });
  const action = app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' }));
  await opened.promise;
  app.identify(2);
  selection.resolve({ uri: 'file:///cache/a.jpg', extension: 'jpg' });
  expect((await action.unwrap()).canceled).toBe(true);
  await app.until((state) => state.journal.hydration === 'ready');
  expect(app.photos.copy).not.toHaveBeenCalled();
  expect(app.store.getState().journal).toMatchObject({ userId: 2, entries: {} });
});

test('an account switch during file copying removes the abandoned copy', async () => {
  const app = setup(); await app.login();
  const copied = deferred<typeof photo>(); const started = deferred<void>();
  app.photos.copy.mockImplementationOnce(() => { started.resolve(); return copied.promise; });
  const operation = app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'camera' }));
  await started.promise; app.identify(2); copied.resolve(photo);
  expect((await operation.unwrap()).canceled).toBe(true);
  await app.until((state) => state.journal.hydration === 'ready');
  expect(app.photos.remove).toHaveBeenCalledWith(1, 42, photo);
  expect(app.storage.save).not.toHaveBeenCalled();
});

test('removing a favourite retains personal content; explicit deletion removes the retained entry', async () => {
  const app = setup(); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Retain this thought' })).unwrap();
  app.store.dispatch(removeFavourite(42));
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Retain this thought');
  app.store.dispatch(addFavourite(article));
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Retain this thought');
  app.store.dispatch(removeFavourite(42));
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'deleteEntry' })).unwrap();
  expect(selectJournalEntry(app.store.getState(), 42)).toBeUndefined();
});

test('a fresh store restores notes and photos for the same user, with no cross-account content', async () => {
  const disk = new Map<number, JournalEntries>(); const app = setup(disk); await app.login();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'After restart' })).unwrap();
  await app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap();
  app.store.dispatch(clearAuthenticatedUser());
  expect(app.store.getState().journal.entries).toEqual({});
  const restarted = setup(disk); await restarted.login();
  expect(selectPersonalNote(restarted.store.getState(), 42)).toBe('After restart');
  expect(selectPhotoCount(restarted.store.getState(), 42)).toBe(1);
  await restarted.login(2);
  expect(restarted.store.getState().journal.entries).toEqual({});
  await restarted.login(1);
  expect(selectPersonalNote(restarted.store.getState(), 42)).toBe('After restart');
});

test('hydration failure blocks edits, preserves disk and retries successfully', async () => {
  const app = setup(); app.storage.load.mockRejectedValueOnce(new Error('Read failed'));
  app.identify(); await app.until((state) => state.journal.hydration === 'error');
  expect(app.storage.save).not.toHaveBeenCalled();
  app.store.dispatch(requestJournalHydration());
  await app.until((state) => state.journal.hydration === 'ready');
  expect(app.store.getState().journal.error).toBeNull();
});

test('late metadata commit stays with its original account and cannot update the new active journal', async () => {
  const app = setup(); await app.login();
  const write = deferred<void>(); const started = deferred<void>();
  app.storage.save.mockImplementationOnce(async (id, entries) => { started.resolve(); await write.promise; app.disk.set(id, entries); });
  const operation = app.store.dispatch(changeJournal({ ...app.target(), kind: 'saveNote', note: 'Account one only' }));
  await started.promise; app.identify(2); write.resolve(); await operation.unwrap();
  await app.until((state) => state.journal.hydration === 'ready');
  expect(app.store.getState().journal).toMatchObject({ userId: 2, entries: {} });
  expect(app.disk.get(1)?.[42].note).toBe('Account one only');
  await app.login(1);
  expect(selectPersonalNote(app.store.getState(), 42)).toBe('Account one only');
});

test('A -> B -> A hydration rejects an old same-user result by session version', async () => {
  const app = setup(); const old = deferred<JournalEntries>(); const last = deferred<JournalEntries>(); const lastStarted = deferred<void>();
  app.storage.load.mockReturnValueOnce(old.promise).mockResolvedValueOnce({})
    .mockImplementationOnce(() => { lastStarted.resolve(); return last.promise; });
  app.identify(1); app.identify(2); app.identify(1);
  old.resolve({ 42: { articleId: 42, title: 'Old', note: 'Obsolete', photos: [], updatedAt: photo.createdAt } });
  await lastStarted.promise;
  expect(app.store.getState().journal.entries).toEqual({});
  expect(app.store.getState().journal.hydration).toBe('loading');
  last.resolve({}); await app.until((state) => state.journal.hydration === 'ready');
  expect(app.store.getState().journal.entries).toEqual({});
});

test('per-article attachment limit prevents opening another picker', async () => {
  const attached = Array.from({ length: 4 }, (_, index) => ({ ...photo, id: `photo_12345678${index}`, path: `user-1/article-42/photo_12345678${index}.jpg` }));
  const app = setup(new Map([[1, { 42: { articleId: 42, title: 'Full', note: '', photos: attached, updatedAt: photo.createdAt } }]]));
  await app.login();
  await expect(app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap()).rejects.toMatchObject({ message: expect.stringContaining('Photo limit reached') });
  expect(app.picker.pick).not.toHaveBeenCalled();
  expect(selectPhotoCount(app.store.getState(), 42)).toBe(4);
});

test('failed orphan cleanup blocks further copies until it can succeed', async () => {
  const app = setup(); await app.login();
  app.photos.cleanup.mockRejectedValueOnce(new Error('Cannot free orphan space'));
  await expect(app.store.dispatch(changeJournal({ ...app.target(), kind: 'addPhoto', source: 'gallery' })).unwrap()).rejects.toBeDefined();
  expect(app.picker.pick).not.toHaveBeenCalled();
  expect(app.photos.copy).not.toHaveBeenCalled();
});
