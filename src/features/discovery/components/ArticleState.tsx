// Share article loading, empty, and error presentation with an optional retry action.
import { ActivityIndicator, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import AppButton from '../../../components/AppButton';
import { useTheme } from '../../../theme';

export default function ArticleState({ title, message, loading, onRetry }: { title: string; message?: string; loading?: boolean; onRetry?: () => void }) {
 const { colors, ui } = useTheme();
  return <View style={ui.state} accessibilityLiveRegion="polite">
    <View style={ui.iconWell}>{loading ? <ActivityIndicator color={colors.secondary} accessibilityLabel="Loading articles" /> : <Feather name={onRetry ? 'wifi-off' : 'compass'} size={26} color={colors.secondary} accessible={false} />}</View>
    <Text style={ui.heading}>{title}</Text>
    {message && <Text style={ui.body}>{message}</Text>}
    {onRetry && <AppButton title="Retry" icon="refresh-cw" onPress={onRetry} />}
  </View>;
}
