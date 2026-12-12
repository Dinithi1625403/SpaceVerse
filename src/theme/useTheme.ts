// Resolve the active Redux preference to its cached palette and styles.
import { useAppSelector } from '../store/hooks';
import { selectThemeMode } from './themeSlice';
import { getTheme } from './tokens';
export function useTheme() { return getTheme(useAppSelector(selectThemeMode)); }
