import { useState, type ComponentProps } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { radius, spacing, useTheme } from '../theme';

type Props = TextInputProps & { label: string; error?: string; password?: boolean; icon: ComponentProps<typeof Feather>['name'] };
export default function AppInput({ label, error, password = false, icon, ...props }: Props) {
 const { colors, ui, isDark } = useTheme();
 const [visible, setVisible] = useState(false);
 return <View style={{ gap: spacing.sm }}>
  <Text style={{ color: colors.text, fontSize: 14 }}>{label}</Text>
  <View style={[styles.field, { backgroundColor: colors.input, borderColor: error ? colors.error : colors.border }]}>
   <Feather name={icon} size={20} color={colors.muted} />
   <TextInput {...props} accessibilityLabel={label} style={[styles.input, { color: colors.text }]} placeholderTextColor={colors.muted} selectionColor={colors.primary} keyboardAppearance={isDark ? 'dark' : 'light'} secureTextEntry={password && !visible} autoCapitalize={props.autoCapitalize ?? 'none'} autoCorrect={false} />
   {password && <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Hide ' + label : 'Show ' + label} onPress={() => setVisible(!visible)} style={styles.toggle}><Feather name={visible ? 'eye-off' : 'eye'} size={20} color={colors.muted} /></Pressable>}
  </View>
  {!!error && <Text accessibilityLiveRegion="polite" style={ui.error}>{error}</Text>}
 </View>;
}
const styles = StyleSheet.create({
 field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.sm, paddingLeft: spacing.md },
 input: { flex: 1, minWidth: 0, minHeight: 52, fontSize: 16, padding: spacing.md },
 toggle: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
