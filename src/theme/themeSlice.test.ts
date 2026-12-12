// Check hydration guards, account-independent preferences, and palette contrast.
import reducer, { requestThemeHydration, restoreTheme, setTheme, toggleTheme, selectThemeMode, selectIsDark } from './themeSlice';
import { clearAuthenticatedUser, setAuthenticatedUser } from '../features/auth/authSlice';
import { getTheme } from './tokens';
import { darkColors, lightColors } from './colors';
function ready(mode: 'dark' | 'light' = 'dark') {
  const loading = reducer(undefined, requestThemeHydration());
  return reducer(loading, restoreTheme({ version: loading.loadVersion, mode }));
}

test('defaults to dark mode and blocks toggles until hydration', () => {
  const initial = reducer(undefined, { type: 'init' });
  expect(initial.mode).toBe('dark');
  expect(initial.bootstrapped).toBe(false);
  expect(reducer(initial, toggleTheme())).toBe(initial);
});

test('toggles both directions and sets a specific mode with typed selectors', () => {
  const initial = ready();
  const light = reducer(initial, toggleTheme());
  expect(selectThemeMode({ theme: light })).toBe('light');
  expect(selectIsDark({ theme: light })).toBe(false);
  expect(reducer(light, toggleTheme()).mode).toBe('dark');
  expect(reducer(initial, setTheme('light')).mode).toBe('light');
  expect(initial.mode).toBe('dark');
});

test('logout and switching accounts do not reset a device preference', () => {
  const light = ready('light');
  expect(reducer(light, clearAuthenticatedUser())).toBe(light);
  expect(reducer(light, setAuthenticatedUser({ id: 2, username: 'other', firstName: 'Other' }))).toBe(light);
});

test('selects correct palette and reuses cached theme styles', () => {
  expect(getTheme('light').colors).toBe(lightColors);
  expect(getTheme('dark').colors).toBe(darkColors);
  expect(getTheme('light').ui.screen.backgroundColor).toBe(lightColors.background);
  expect(getTheme('dark').ui.screen.backgroundColor).toBe(darkColors.background);
  expect(getTheme('light')).toBe(getTheme('light'));
  expect(getTheme('light').ui).not.toBe(getTheme('dark').ui);
});

function luminance(hex: string) {
  const rgb = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function contrast(first: string, second: string) {
  const a = luminance(first); const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
test.each(['light', 'dark'] as const)('%s palettes maintain 4.5:1 for normal text and buttons', (mode) => {
  const colors = getTheme(mode).colors;
  for (const foreground of [colors.text, colors.muted, colors.secondary, colors.success, colors.warning, colors.error]) {
    for (const background of [colors.background, colors.surface, colors.elevated, colors.input, colors.notes]) {
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(contrast(colors.buttonText, colors.button)).toBeGreaterThanOrEqual(4.5);
});
