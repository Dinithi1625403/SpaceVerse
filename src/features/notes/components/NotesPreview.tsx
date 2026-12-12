// Summarize saved text and photos with an action to open the full editor.
import { Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { Feather } from '@expo/vector-icons';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { selectNoteByArticleId } from '../notesSelectors';
import PhotoPreviewStrip from './PhotoPreviewStrip';

export default function NotesPreview({ articleId, onPress }: { articleId: number; onPress: () => void }) {
 const { colors, ui } = useTheme();
  const entry = useAppSelector((state) => selectNoteByArticleId(state, articleId));
  const userId = useAppSelector((state) => state.notes.userId);
  return <View style={{ gap: spacing.sm }}>
    <View style={ui.row}><Feather name="edit-3" size={20} color={colors.secondary} accessible={false} /><Text style={[ui.label, { flexShrink: 1 }]}>{entry ? 'YOUR PERSONAL NOTES' : 'PERSONAL NOTES & PHOTOS'}</Text></View>
    {!!entry?.note && <Text numberOfLines={2} style={ui.body}>{entry.note}</Text>}
    {!!entry?.photos.length && <Text style={ui.body}>{entry.photos.length} attached {entry.photos.length === 1 ? 'photograph' : 'photographs'}</Text>}
    {entry && userId !== null && <PhotoPreviewStrip userId={userId} articleId={articleId} photos={entry.photos} />}
    {!entry && <Text style={ui.caption}>Keep a thought. Capture a connection.</Text>}
    <AppButton title={entry ? 'Edit Note & Photos' : 'Add Note & Photos'} icon={entry ? 'edit-3' : 'plus'} onPress={onPress} />
  </View>;
}
