// Check preference round trips, invalid values, and recoverable storage failures.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themeStorage, THEME_KEY } from './themeStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() } }));
const getItem = jest.mocked(AsyncStorage.getItem);
const setItem = jest.mocked(AsyncStorage.setItem);
beforeEach(() => { jest.resetAllMocks(); });

test.each(['dark', 'light'] as const)('saves and loads %s at one device-wide key', async (mode) => {
  setItem.mockResolvedValue(); getItem.mockResolvedValue(mode);
  await themeStorage.saveTheme(mode);
  expect(setItem).toHaveBeenCalledWith(THEME_KEY, mode);
  expect(await themeStorage.loadTheme()).toBe(mode);
});

test.each([null, '', 'system', 'LIGHT', '{}'])('missing or invalid preference %s defaults to dark', async (value) => {
  getItem.mockResolvedValue(value);
  expect(await themeStorage.loadTheme()).toBe('dark');
  expect(setItem).not.toHaveBeenCalled();
});

test('read/write failures are explicit', async () => {
  getItem.mockRejectedValue(new Error('Disk'));
  await expect(themeStorage.loadTheme()).rejects.toThrow('Could not read');
  setItem.mockRejectedValue(new Error('Full'));
  await expect(themeStorage.saveTheme('light')).rejects.toThrow('could not be saved');
});

test('a hanging initial storage read times out so app access can fall back', async () => {
  jest.useFakeTimers();
  try {
    getItem.mockReturnValue(new Promise(() => {}));
    const result = expect(themeStorage.loadTheme()).rejects.toThrow('Could not read');
    await jest.advanceTimersByTimeAsync(5000);
    await result;
  } finally { jest.useRealTimers(); }
});
