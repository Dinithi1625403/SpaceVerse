import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../features/auth/AuthContext';
import LoadingScreen from '../components/LoadingScreen';
import { colors } from '../theme';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border } };
export default function RootNavigator() {
 const { user, restoring, restoreError, restore } = useAuth();
 if (restoring || restoreError) return <LoadingScreen error={restoreError} onRetry={() => void restore()} />;
 return <NavigationContainer theme={theme}>{user ? <MainTabs key="authenticated" /> : <AuthStack key="guest" />}</NavigationContainer>;
}
