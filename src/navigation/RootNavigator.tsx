// Verify the stored session before choosing authenticated or guest navigation.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { clearAuthenticatedUser, selectIsAuthenticated, setAuthenticatedUser } from '../features/auth/authSlice';
import { restoreSession } from '../features/auth/services/authSession';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import LoadingScreen from '../components/LoadingScreen';
import { useTheme } from '../theme';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';


export default function RootNavigator() {
 const { colors, isDark } = useTheme();
 const theme = useMemo(() => ({ ...(isDark ? DarkTheme : DefaultTheme), colors: { ...(isDark ? DarkTheme : DefaultTheme).colors, primary: colors.primary, background: colors.background, card: colors.navigation, text: colors.text, border: colors.border, notification: colors.error } }), [colors, isDark]);
  const dispatch = useAppDispatch();
  const authenticated = useAppSelector(selectIsAuthenticated);
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<string>();

  const restore = useCallback(async () => {
    try {
      const user = await restoreSession();
      dispatch(user ? setAuthenticatedUser(user) : clearAuthenticatedUser());
    } catch (error) {
      setRestoreError(error instanceof Error ? error.message : 'Unable to restore session.');
    } finally {
      setRestoring(false);
    }
  }, [dispatch]);

  // Startup synchronizes secure storage and the server; state updates follow awaited I/O.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void restore(); }, [restore]);

  function retry() {
    setRestoring(true);
    setRestoreError(undefined);
    void restore();
  }

  // A Redux profile alone never bypasses startup token verification.
  if (restoring || restoreError) return <LoadingScreen error={restoreError} onRetry={retry} />;
  return <NavigationContainer theme={theme}>{authenticated ? <MainTabs key="authenticated" /> : <AuthStack key="guest" />}</NavigationContainer>;
}
