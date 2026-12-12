// Pair a labeled search field with a clear action when a query is present.
import { Pressable, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import AppInput from './AppInput';
import { useTheme } from '../theme';

export default function SearchBar({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string }) {
  const { colors, ui } = useTheme();
  return <View style={[ui.row, { alignItems: 'flex-end', flexWrap: 'nowrap' }]}>
    <View style={{ flex: 1 }}><AppInput label={label} icon="search" value={value} onChangeText={onChange} placeholder={placeholder} returnKeyType="search" /></View>
    {!!value && <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label.toLowerCase()}`} onPress={() => onChange('')} style={ui.iconWell}><Feather name="x" size={22} color={colors.secondary} accessible={false} /></Pressable>}
  </View>;
}
