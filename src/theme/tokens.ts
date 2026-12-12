// Share layout tokens and cached themed styles across screens and controls.
import { StyleSheet } from 'react-native';
import { darkColors, lightColors, type ThemeColors, type ThemeMode } from './colors';
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 12, md: 20, lg: 28 };
export const typography = { display: 44, title: 32, heading: 23, card: 21, body: 16, caption: 13 };
export const fontWeight = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;
export const iconSize = { sm: 18, md: 22, lg: 28, hero: 40 };
export const controlSize = 52;
function createUI(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.md, width: '100%', maxWidth: 680, alignSelf: 'center' },
    title: { color: colors.text, fontSize: typography.title, fontWeight: fontWeight.bold, letterSpacing: -0.8 },
    heading: { color: colors.text, fontSize: typography.heading, fontWeight: fontWeight.bold, letterSpacing: -0.4 },
    cardTitle: { color: colors.text, fontSize: typography.card, fontWeight: fontWeight.bold, lineHeight: 29, letterSpacing: -0.3 },
    body: { color: colors.muted, fontSize: typography.body, lineHeight: 26 },
    reading: { color: colors.text, fontSize: 18, lineHeight: 30 },
    caption: { color: colors.muted, fontSize: typography.caption, lineHeight: 20 },
    label: { color: colors.secondary, fontSize: 11, fontWeight: fontWeight.bold, letterSpacing: 1.7 },
    error: { color: colors.error, fontSize: typography.caption, lineHeight: 20 },
    panel: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 1 },
    hero: { width: '100%', aspectRatio: 1.5, borderRadius: radius.md, backgroundColor: colors.placeholder },
    cardImage: { width: '100%', aspectRatio: 1.8, borderRadius: radius.md, backgroundColor: colors.placeholder },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
    badge: { alignSelf: 'flex-start', maxWidth: '100%', borderRadius: radius.sm, backgroundColor: colors.elevated, paddingHorizontal: 12, paddingVertical: spacing.sm },
    badgeText: { color: colors.secondary, fontSize: typography.caption, fontWeight: fontWeight.semibold },
    iconWell: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.elevated, alignItems: 'center', justifyContent: 'center' },
    button: { minHeight: controlSize, padding: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    buttonText: { fontSize: typography.body, fontWeight: fontWeight.semibold, textAlign: 'center', flexShrink: 1 },
    input: { minHeight: 56, fontSize: typography.body, color: colors.text, padding: spacing.md },
    noteInput: { minHeight: 172, color: colors.text, backgroundColor: colors.input, padding: spacing.md, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, fontSize: typography.body, lineHeight: 26 },
    divider: { height: 1, backgroundColor: colors.border },
    notes: { borderRadius: radius.lg, backgroundColor: colors.notes, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.md },
    state: { padding: spacing.lg, gap: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
    photoTile: { flexBasis: 112, flexGrow: 1, minWidth: 0, gap: spacing.sm },
    photo: { width: '100%', aspectRatio: 1, borderRadius: radius.sm },
    navTitle: { fontSize: 20, fontWeight: fontWeight.bold, letterSpacing: -0.4 },
  });
}
function createTheme(mode: ThemeMode, colors: ThemeColors) {
  return { mode, colors, isDark: mode === 'dark', spacing, radius, typography, ui: createUI(colors) };
}
// Construct style sheets once, not on every screen render or Redux update.
const themes = { dark: createTheme('dark', darkColors), light: createTheme('light', lightColors) };
export const getTheme = (mode: ThemeMode) => themes[mode];
