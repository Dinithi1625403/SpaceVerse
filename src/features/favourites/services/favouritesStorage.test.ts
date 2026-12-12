// Check metadata whitelisting, deduplication, account keys, and storage failures.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { favouritesStorage, favouritesStorageKey } from './favouritesStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: { getItem: jest.fn(), setItem: jest.fn() },
}));
const getItem = jest.mocked(AsyncStorage.getItem);
const setItem = jest.mocked(AsyncStorage.setItem);
beforeEach(() => { jest.resetAllMocks(); });

test('missing storage loads an empty collection without writing', async () => {
  getItem.mockResolvedValue(null);
  expect(await favouritesStorage.load(1)).toEqual([]);
  expect(getItem).toHaveBeenCalledWith('@orbit/favourites/1');
  expect(setItem).not.toHaveBeenCalled();
});

test('saves JSON with whitelisted metadata and loads deduplicated data', async () => {
  const article = { id: 42, title: 'Space', summary: null, secret: 'not-saved' };
  setItem.mockResolvedValue();
  await favouritesStorage.save(1, [article]);
  expect(setItem).toHaveBeenCalledWith('@orbit/favourites/1', JSON.stringify([{ id: 42, title: 'Space', summary: null }]));
  getItem.mockResolvedValue(JSON.stringify([article, article]));
  expect(await favouritesStorage.load(1)).toEqual([{ id: 42, title: 'Space', summary: null }]);
});

test.each(['{broken', '{}', 'null', '[null]', '[{"id":0}]', '[{"id":1.5}]', '[{"id":"42"}]', '[{"id":42,"title":12}]'])('rejects malformed data without overwriting it: %s', async (raw) => {
  getItem.mockResolvedValue(raw);
  await expect(favouritesStorage.load(1)).rejects.toThrow();
  expect(setItem).not.toHaveBeenCalled();
});

test('uses account-specific keys', async () => {
  const data = new Map<string, string>();
  getItem.mockImplementation(async (key) => data.get(key) ?? null);
  setItem.mockImplementation(async (key, value) => { data.set(key, value); });
  await favouritesStorage.save(1, [{ id: 42 }]);
  await favouritesStorage.save(2, [{ id: 99 }]);
  expect(await favouritesStorage.load(1)).toEqual([{ id: 42 }]);
  expect(await favouritesStorage.load(2)).toEqual([{ id: 99 }]);
  expect(() => favouritesStorageKey(-1)).toThrow('Invalid account ID');
});

test('reports native read and write failures', async () => {
  getItem.mockRejectedValue(new Error('disk'));
  await expect(favouritesStorage.load(1)).rejects.toThrow('Could not read');
  setItem.mockRejectedValue(new Error('disk full'));
  await expect(favouritesStorage.save(1, [{ id: 42 }])).rejects.toThrow('could not be saved');
});
