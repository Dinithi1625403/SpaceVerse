// Expose the selected filter visually and through accessibility state.
import { Pressable, Text } from 'react-native';
import { useTheme } from '../theme';
export default function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: selected ? colors.secondary : colors.border, backgroundColor: selected ? colors.elevated : colors.surface, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}><Text style={{ color: selected ? colors.secondary : colors.text, fontWeight: '600' }}>{label}</Text></Pressable>;
}
