import { ActivityIndicator, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { useTheme } from '../../../theme';

export default function ArticleState({ title, message, loading, onRetry }: { title: string; message?: string; loading?: boolean; onRetry?: () => void }) {
 const { colors, ui } = useTheme();
  return <View style={ui.panel} accessibilityLiveRegion="polite">
    {loading && <ActivityIndicator color={colors.secondary} accessibilityLabel="Loading articles" />}
    <Text style={ui.heading}>{title}</Text>
    {message && <Text style={ui.body}>{message}</Text>}
    {onRetry && <AppButton title="Retry" onPress={onRetry} />}
  </View>;
}
