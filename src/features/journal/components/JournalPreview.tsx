import { Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { Feather } from '@expo/vector-icons';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { selectJournalEntry } from '../selectors';

export default function JournalPreview({ articleId, onPress }: { articleId: number; onPress: () => void }) {
 const { colors, ui } = useTheme();
  const entry = useAppSelector((state) => selectJournalEntry(state, articleId));
  return <View style={{ gap: spacing.sm }}>
    <View style={ui.row}><Feather name="edit-3" size={20} color={colors.secondary} accessible={false} /><Text style={[ui.label, { flexShrink: 1 }]}>{entry ? 'YOUR PERSONAL JOURNAL' : 'PERSONAL NOTES & PHOTOS'}</Text></View>
    {!!entry?.note && <Text numberOfLines={2} style={ui.body}>{entry.note}</Text>}
    {!!entry?.photos.length && <Text style={ui.body}>{entry.photos.length} attached {entry.photos.length === 1 ? 'photograph' : 'photographs'}</Text>}
    {!entry && <Text style={ui.caption}>Keep a thought. Capture a connection.</Text>}
    <AppButton title={entry ? 'Edit Note & Photos' : 'Add Note & Photos'} icon={entry ? 'edit-3' : 'plus'} onPress={onPress} />
  </View>;
}
