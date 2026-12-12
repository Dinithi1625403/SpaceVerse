// Gate startup on theme restoration and expose recoverable preference errors.
import { useEffect, type ReactNode } from 'react';
import { ActivityIndicator, Appearance, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { requestThemeHydration, retryThemeSave } from '../theme/themeSlice';
import { useTheme } from '../theme';
import AppButton from './AppButton';

export default function ThemePersistence({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { colors, ui, isDark, mode } = useTheme();
  const hydration = useAppSelector((state) => state.theme.hydration);
  const bootstrapped = useAppSelector((state) => state.theme.bootstrapped);
  const readError = useAppSelector((state) => state.theme.readError);
  const writeError = useAppSelector((state) => state.theme.writeError);
  useEffect(() => { Appearance.setColorScheme(mode); }, [mode]);
  useEffect(() => () => Appearance.setColorScheme('auto'), []);
  useEffect(() => { if (hydration === 'idle') dispatch(requestThemeHydration()); }, [dispatch, hydration]);
  return <View style={ui.screen}>
    <StatusBar style={isDark ? 'light' : 'dark'} />
    {!bootstrapped ? <View style={[ui.content, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
      <ActivityIndicator color={colors.secondary} accessibilityLabel="Restoring theme preference" />
      <Text style={ui.body}>Preparing Orbit...</Text>
    </View> : <>
      {(readError || writeError) && <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: colors.surface }}>
        <View style={ui.content} accessibilityLiveRegion="polite">
          <Text style={ui.error}>{readError || writeError}</Text>
          <AppButton title={readError ? 'Retry theme preference' : 'Retry saving theme'} onPress={() => dispatch(readError ? requestThemeHydration() : retryThemeSave())} />
        </View>
      </SafeAreaView>}
      <View style={{ flex: 1 }}>{children}</View>
    </>}
  </View>;
}
