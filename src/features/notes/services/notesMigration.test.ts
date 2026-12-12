// Verify migration preserves originals on failure and never silently overwrites conflicts.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notesStorage } from './notesStorage';
import type { NoteEntries } from '../notesTypes';

const disk = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() } }));
const legacyKey = (id: number) => `@orbit/journal/${id}`;
const entries: NoteEntries = { 42: { articleId: 42, title: 'A mission', note: 'Keep my thought', photos: [{ id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: '2026-12-12T10:00:00Z' }], updatedAt: '2026-12-12T10:00:00Z' } };
beforeEach(() => {
  jest.resetAllMocks(); disk.clear();
  jest.mocked(AsyncStorage.getItem).mockImplementation(async (key) => disk.get(key) ?? null);
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => { disk.set(key, value); });
  jest.mocked(AsyncStorage.removeItem).mockImplementation(async (key) => { disk.delete(key); });
});
test('migrates one account only, verifies durability before removing old metadata and keeps photo references', async () => {
  disk.set(legacyKey(1), JSON.stringify(entries)); disk.set(legacyKey(2), 'other account data');
  jest.mocked(AsyncStorage.removeItem).mockImplementation(async (key) => {
    expect(JSON.parse(disk.get('@orbit/notes/1') || 'null')).toEqual(entries);
    disk.delete(key);
  });
  expect(await notesStorage.load(1)).toEqual(entries);
  expect(disk.has(legacyKey(1))).toBe(false);
  expect(disk.get(legacyKey(2))).toBe('other account data');
  expect(jest.mocked(AsyncStorage.getItem).mock.calls.filter(([key]) => key === '@orbit/notes/1')).toHaveLength(2);
  expect(await notesStorage.load(1)).toEqual(entries);
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
});
test('a current-only collection is read without migration or writes', async () => {
  disk.set('@orbit/notes/1', JSON.stringify(entries));
  expect(await notesStorage.load(1)).toEqual(entries);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled(); expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
});
test('merges disjoint collections, but never silently overwrites conflicting article content', async () => {
  const other = { ...entries[42], articleId: 7, photos: [], title: 'Other' };
  disk.set('@orbit/notes/1', JSON.stringify({ 7: other })); disk.set(legacyKey(1), JSON.stringify(entries));
  expect(await notesStorage.load(1)).toEqual({ 7: other, ...entries });
  disk.set(legacyKey(1), JSON.stringify({ 42: { ...entries[42], note: 'A different version', updatedAt: '2026-12-13T10:00:00Z' } }));
  const current = disk.get('@orbit/notes/1');
  await expect(notesStorage.load(1)).rejects.toThrow('Conflicting saved Notes');
  expect(disk.get('@orbit/notes/1')).toBe(current); expect(disk.has(legacyKey(1))).toBe(true);
});
test('invalid or foreign-account photo data stays untouched', async () => {
  disk.set(legacyKey(2), JSON.stringify(entries));
  await expect(notesStorage.load(2)).rejects.toThrow('damaged');
  expect(AsyncStorage.setItem).not.toHaveBeenCalled(); expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
});
test('a failed migration write preserves the original and recovers on retry', async () => {
  disk.set(legacyKey(1), JSON.stringify(entries));
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Disk full'));
  await expect(notesStorage.load(1)).rejects.toThrow('Disk full');
  expect(disk.get(legacyKey(1))).toBe(JSON.stringify(entries));
  expect(await notesStorage.load(1)).toEqual(entries);
});
test('a failed readback does not delete originals or photo references', async () => {
  disk.set(legacyKey(1), JSON.stringify(entries));
  jest.mocked(AsyncStorage.setItem).mockResolvedValueOnce(undefined);
  await expect(notesStorage.load(1)).rejects.toThrow('could not verify');
  expect(AsyncStorage.removeItem).not.toHaveBeenCalled(); expect(disk.has(legacyKey(1))).toBe(true);
});
test('legacy removal failure leaves a verified copy and retries idempotently', async () => {
  disk.set(legacyKey(1), JSON.stringify(entries));
  jest.mocked(AsyncStorage.removeItem).mockRejectedValueOnce(new Error('Removal failed'));
  await expect(notesStorage.load(1)).rejects.toThrow('Removal failed');
  expect(JSON.parse(disk.get('@orbit/notes/1') || 'null')).toEqual(entries);
  expect(disk.has(legacyKey(1))).toBe(true);
  expect(await notesStorage.load(1)).toEqual(entries);
  expect(disk.has(legacyKey(1))).toBe(false);
});
test('concurrent hydration migrates once without duplicate records', async () => {
  disk.set(legacyKey(1), JSON.stringify(entries));
  const results = await Promise.all([notesStorage.load(1), notesStorage.load(1)]);
  expect(results).toEqual([entries, entries]); expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
});
test('records without update dates remain accessible with an unknown-date sentinel', async () => {
  const old = { 42: { ...entries[42], updatedAt: undefined } };
  disk.set(legacyKey(1), JSON.stringify(old));
  expect((await notesStorage.load(1))[42]).toMatchObject({ note: entries[42].note, photos: entries[42].photos, updatedAt: '1970-01-01T00:00:00.000Z' });
});
