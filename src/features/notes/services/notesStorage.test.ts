// Check note validation, account isolation, metadata round trips, and storage failures.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notesKey, notesStorage, validateNotes } from './notesStorage';
import { validNote, type NoteEntries } from '../notesTypes';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() } }));
const getItem = jest.mocked(AsyncStorage.getItem);
const setItem = jest.mocked(AsyncStorage.setItem);
const timestamp = '2026-12-12T10:00:00Z';
const entries: NoteEntries = { 42: { articleId: 42, title: 'Space', note: 'My thought', photos: [{ id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: timestamp }], updatedAt: timestamp } };
beforeEach(() => { jest.resetAllMocks(); });

test('validates notes without accepting whitespace or excess length', () => {
  expect(validNote('  Curious!  ')).toBe('Curious!');
  expect(() => validNote(' \n ')).toThrow('Write a note');
  expect(() => validNote('a'.repeat(1001))).toThrow('1000');
  expect(validNote('a'.repeat(1000))).toHaveLength(1000);
});

test('missing storage hydrates empty without writing', async () => {
  getItem.mockResolvedValue(null);
  expect(await notesStorage.load(1)).toEqual({});
  expect(setItem).not.toHaveBeenCalled();
});

test('metadata roundtrip preserves notes, relative paths and account keys', async () => {
  setItem.mockResolvedValue();
  await notesStorage.save(1, entries);
  expect(setItem).toHaveBeenCalledWith('@orbit/notes/1', JSON.stringify(entries));
  getItem.mockResolvedValue(JSON.stringify(entries));
  expect(await notesStorage.load(1)).toEqual(entries);
  expect(notesKey(2)).toBe('@orbit/notes/2');
  expect(() => notesKey(0)).toThrow('Invalid account');
});

test.each(['{broken', 'null', '[]', '{"42":{}}', JSON.stringify({ ...entries, 7: entries[42] })])('rejects malformed stored data without overwriting it: %s', async (raw) => {
  getItem.mockResolvedValue(raw);
  await expect(notesStorage.load(1)).rejects.toThrow();
  expect(setItem).not.toHaveBeenCalled();
});

test('rejects foreign account paths, traversal, duplicate photos and invalid timestamps', () => {
  expect(() => validateNotes(entries, 2)).toThrow('damaged');
  const entry = entries[42];
  expect(() => validateNotes({ 42: { ...entry, photos: [{ ...entry.photos[0], path: '../secret.jpg' }] } }, 1)).toThrow();
  expect(() => validateNotes({ 42: { ...entry, photos: [entry.photos[0], entry.photos[0]] } }, 1)).toThrow();
  expect(() => validateNotes({ 42: { ...entry, updatedAt: 'not-a-date' } }, 1)).toThrow();
});

test('read and write failures are surfaced and do not erase data', async () => {
  getItem.mockRejectedValue(new Error('disk'));
  await expect(notesStorage.load(1)).rejects.toThrow('Could not read');
  setItem.mockRejectedValue(new Error('full'));
  await expect(notesStorage.save(1, entries)).rejects.toThrow('Could not save');
});

test('a stalled native notes read reports a recoverable error rather than hiding the editor forever', async () => {
  jest.useFakeTimers();
  try {
    getItem.mockReturnValueOnce(new Promise(() => {}));
    const failure = expect(notesStorage.load(1)).rejects.toThrow('Could not read your personal notes');
    await jest.advanceTimersByTimeAsync(10000);
    await failure;
    expect(setItem).not.toHaveBeenCalled();
  } finally { jest.useRealTimers(); }
});
