// Block theme changes during hydration and expose the active mode as an accessible switch.
import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleTheme } from '../theme/themeSlice';
import { radius, useTheme } from '../theme';

export default function ThemeToggle() {
  const dispatch = useAppDispatch();
  const { colors, isDark, ui } = useTheme();
  const loading = useAppSelector((state) => state.theme.hydration !== 'ready');
  return <Pressable
    accessibilityRole="switch"
    accessibilityLabel="Dark mode"
    accessibilityHint={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    accessibilityState={{ checked: isDark, disabled: loading }}
    disabled={loading}
    onPress={() => dispatch(toggleTheme())}
    style={({ pressed }) => [ui.iconWell, { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: pressed ? colors.elevated : colors.background, opacity: loading ? 0.6 : 1, borderWidth: 1, borderColor: colors.border }]}
  >
    <Feather name={isDark ? 'sun' : 'moon'} size={22} color={colors.secondary} />
  </Pressable>;
}
