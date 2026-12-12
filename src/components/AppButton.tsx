import { ActivityIndicator, Pressable, Text, StyleSheet } from 'react-native';
import { radius, spacing, useTheme } from '../theme';

type Props = { title: string; onPress: () => void; loading?: boolean; secondary?: boolean; disabled?: boolean };
export default function AppButton({ title, onPress, loading = false, secondary = false, disabled = false }: Props) {
 const { colors } = useTheme();
 const textColor = secondary ? colors.text : colors.buttonText;
 return <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || loading, busy: loading }} onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [styles.button, { backgroundColor: secondary ? colors.elevated : colors.button, borderWidth: secondary ? 1 : 0, borderColor: colors.border, opacity: disabled || loading || pressed ? 0.6 : 1 }]}>
  {loading ? <ActivityIndicator color={textColor} accessibilityLabel="Please wait" /> : <Text style={[styles.text, { color: textColor }]}>{title}</Text>}
 </Pressable>;
}
const styles = StyleSheet.create({
 button: { minHeight: 52, padding: spacing.md, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
 text: { fontSize: 16, fontWeight: '700' },
});
