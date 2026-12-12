import { StyleSheet } from 'react-native';
import { darkColors, lightColors, type ThemeColors, type ThemeMode } from './colors';
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 12, md: 20, lg: 28 };
export const typography = { title: 36, heading: 26, body: 16, caption: 13 };
function createUI(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
    title: { color: colors.text, fontSize: typography.title, fontWeight: '700' },
    heading: { color: colors.text, fontSize: typography.heading, fontWeight: '700' },
    body: { color: colors.muted, fontSize: typography.body, lineHeight: 25 },
    label: { color: colors.secondary, fontSize: typography.caption, fontWeight: '700', letterSpacing: 2 },
    error: { color: colors.error, fontSize: typography.caption, lineHeight: 20 },
    panel: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
    hero: { width: '100%', height: 240, borderRadius: radius.md, backgroundColor: colors.placeholder },
  });
}
function createTheme(mode: ThemeMode, colors: ThemeColors) {
  return { mode, colors, isDark: mode === 'dark', spacing, radius, typography, ui: createUI(colors) };
}
// Construct style sheets once, not on every screen render or Redux update.
const themes = { dark: createTheme('dark', darkColors), light: createTheme('light', lightColors) };
export const getTheme = (mode: ThemeMode) => themes[mode];
