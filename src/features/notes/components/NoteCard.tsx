// Summarize a saved entry with edit, article, and deletion actions.
import { Alert, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import ArticleImage from '../../discovery/components/ArticleImage';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import type { NoteEntry, NoteTarget } from '../notesTypes';
import { changeNotes } from '../services/notesActions';
import PhotoPreviewStrip from './PhotoPreviewStrip';

export default function NoteCard({ entry, target, onEdit, onArticle }: { entry: NoteEntry; target: NoteTarget; onEdit: () => void; onArticle: () => void }) {
  const { ui } = useTheme();
  const dispatch = useAppDispatch();
  const busy = useAppSelector((state) => state.notes.busy);
  const article = useAppSelector((state) => state.favourites.articles.find((item) => item.id === entry.articleId));
  const date = Date.parse(entry.updatedAt);
  function remove(all: boolean) {
    Alert.alert(all ? 'Delete Notes & Photos?' : 'Delete Note?', all ? 'This removes the text and Orbit photo copies. Gallery originals stay.' : 'Only the note text will be deleted. Your photographs stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void dispatch(changeNotes({ ...target, kind: all ? 'deleteEntry' : 'deleteNote' })); } },
    ]);
  }
  return <View style={ui.panel}>
    <ArticleImage uri={article?.image_url} title={entry.title} style={[ui.cardImage, { aspectRatio: 2.5 }]} />
    <Text style={ui.cardTitle}>{entry.title}</Text>
    <Text style={ui.caption}>{date > 0 ? `Updated ${new Date(date).toLocaleDateString('en-GB')}` : 'Update date unavailable'}</Text>
    <Text numberOfLines={3} style={ui.body}>{entry.note || 'Photos only — add a thought whenever inspiration strikes.'}</Text>
    <Text style={ui.caption}>{entry.photos.length} photographs</Text>
    <PhotoPreviewStrip userId={target.userId} articleId={entry.articleId} photos={entry.photos} />
    <AppButton title="Edit Note" icon="edit-3" disabled={busy} onPress={onEdit} />
    <AppButton title="View Article" icon="external-link" secondary onPress={onArticle} />
    {!!entry.note && <AppButton title="Delete Note" icon="trash-2" secondary destructive disabled={busy} onPress={() => remove(false)} />}
    <AppButton title="Delete Notes & Photos" secondary destructive disabled={busy} onPress={() => remove(true)} />
  </View>;
}
