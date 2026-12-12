import { ActivityIndicator, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';
import AppButton from './AppButton';
export default function LoadingScreen({ error, onRetry }: { error?: string; onRetry?: () => void }) {
 const { colors, ui } = useTheme();
 return <View style={[ui.screen, { justifyContent: 'center' }]}><View style={[ui.content, { alignItems: 'center' }]}>
  <Feather name="compass" size={56} color={colors.secondary} />
  <Text style={ui.title}>orbit.</Text><Text style={ui.body}>Preparing your next discovery</Text>
  {error ? <><Text style={ui.error} accessibilityLiveRegion="polite">{error}</Text>{onRetry && <AppButton title="Retry session" onPress={onRetry} />}</> : <ActivityIndicator color={colors.primary} size="large" />}
 </View></View>;
}
