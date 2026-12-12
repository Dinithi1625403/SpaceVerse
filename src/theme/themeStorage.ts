// Persist the device theme preference independently of the signed-in account.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from './colors';
export const THEME_KEY = '@orbit/theme';
export interface ThemeStorage { loadTheme(): Promise<ThemeMode>; saveTheme(mode: ThemeMode): Promise<void> }
export const themeStorage: ThemeStorage = {
  async loadTheme() {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const raw = await Promise.race([
        AsyncStorage.getItem(THEME_KEY),
        new Promise<never>((_resolve, reject) => { timer = setTimeout(() => reject(new Error('Theme read timed out')), 5000); }),
      ]);
      return raw === 'light' || raw === 'dark' ? raw : 'dark';
    } catch { throw new Error('Could not read the saved theme. You can keep using Orbit or retry.'); }
    finally { clearTimeout(timer); }
  },
  async saveTheme(mode) {
    try { await AsyncStorage.setItem(THEME_KEY, mode); }
    catch { throw new Error('Your selected theme is active but could not be saved. Retry before restarting to keep this choice.'); }
  },
};
