// Share themed action styles and block repeated presses while loading.
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { iconSize, useTheme } from '../theme';

type Props = { title: string; onPress: () => void; loading?: boolean; secondary?: boolean; disabled?: boolean; icon?: ComponentProps<typeof Feather>['name']; destructive?: boolean };
export default function AppButton({ title, onPress, loading = false, secondary = false, disabled = false, icon, destructive = false }: Props) {
 const { colors, ui } = useTheme();
 const textColor = secondary ? colors.text : colors.buttonText;
 const label = <Text style={[ui.buttonText, { color: destructive ? colors.error : textColor }]}>{title}</Text>;
 return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: disabled || loading, busy: loading }} onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [ui.button, { backgroundColor: secondary ? colors.elevated : colors.button, borderWidth: secondary ? 1 : 0, borderColor: colors.border, opacity: disabled || loading ? 0.5 : pressed ? 0.8 : 1 }]}>
  {loading ? <ActivityIndicator color={textColor} accessibilityLabel="Please wait" /> : icon ? <View style={ui.row}><Feather name={icon} size={iconSize.sm} color={destructive ? colors.error : textColor} accessible={false} />{label}</View> : label}
 </Pressable>;
}
