import { ActivityIndicator, Pressable, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme';
type Props = { title: string; onPress: () => void; loading?: boolean; secondary?: boolean; disabled?: boolean };
export default function AppButton({ title, onPress, loading = false, secondary = false, disabled = false }: Props) {
 return <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || loading, busy: loading }} onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.button, secondary && styles.secondary, { opacity: disabled || loading || pressed ? 0.6 : 1 }]}>
  {loading ? <ActivityIndicator color={colors.text} accessibilityLabel="Please wait" /> : <Text style={styles.text}>{title}</Text>}
 </Pressable>;
}
const styles = StyleSheet.create({
 button: { minHeight: 52, padding: spacing.md, borderRadius: radius.sm, backgroundColor: '#6D3CCF', alignItems: 'center', justifyContent: 'center' },
 secondary: { backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.border },
 text: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
