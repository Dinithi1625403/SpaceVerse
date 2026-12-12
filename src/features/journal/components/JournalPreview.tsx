import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { selectJournalEntry } from '../selectors';

export default function JournalPreview({ articleId, onPress }: { articleId: number; onPress: () => void }) {
 const { colors, ui } = useTheme();
  const entry = useAppSelector((state) => selectJournalEntry(state, articleId));
  return <Pressable accessibilityRole="button" accessibilityLabel={entry ? 'View or edit personal journal' : 'Add personal notes and photographs'} onPress={onPress} style={[ui.panel, { minHeight: 48 }]}>
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}><Feather name="edit-3" size={20} color={colors.secondary} /><Text style={ui.label}>{entry ? 'YOUR PERSONAL JOURNAL' : 'ADD A PERSONAL TOUCH'}</Text></View>
    {!!entry?.note && <Text numberOfLines={2} style={ui.body}>{entry.note}</Text>}
    {!!entry?.photos.length && <Text style={ui.body}>{entry.photos.length} attached {entry.photos.length === 1 ? 'photograph' : 'photographs'}</Text>}
    <Text style={ui.body}>{entry ? 'Open to view or edit' : 'Add a note or photograph'}</Text>
  </Pressable>;
}
