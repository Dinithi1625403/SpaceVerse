// Keep personal entries accessible after their articles leave favourites.
import { Alert, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { changeNotes } from '../services/notesActions';

export default function RetainedNotes({ onOpen }: { onOpen: (articleId: number) => void }) {
 const { ui } = useTheme();
  const dispatch = useAppDispatch();
  const notes = useAppSelector((state) => state.notes);
  const favourites = useAppSelector((state) => state.favourites.articles);
  const ready = useAppSelector((state) => state.favourites.hydration === 'ready');
  if (!ready || notes.hydration !== 'ready' || notes.userId === null) return null;
  const userId = notes.userId;
  const retained = Object.values(notes.entries).filter((entry) => !favourites.some((article) => article.id === entry.articleId));
  if (!retained.length) return null;
  return <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
    <Text style={ui.heading}>Retained personal notes</Text>
    <Text style={ui.body}>These articles are no longer favourites. Your notes and photographs stay until you delete them, and can still be edited from Notes. Limits: 100 entries and 40 photographs per account.</Text>
    {retained.map((entry) => <View key={entry.articleId} style={ui.panel}>
      <Text style={ui.cardTitle}>{entry.title}</Text>
      {!!entry.note && <Text style={ui.body} numberOfLines={2}>{entry.note}</Text>}
      <Text style={ui.body}>{entry.photos.length} photographs</Text>
      <AppButton title="Open retained notes" icon="book-open" secondary onPress={() => onOpen(entry.articleId)} />
      <AppButton title="Delete personal content" icon="trash-2" destructive secondary disabled={notes.busy} onPress={() => Alert.alert('Delete personal notes?', 'This permanently removes this article\'s saved note and Orbit photo copies. Gallery originals stay.', [
        { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { void dispatch(changeNotes({ userId, version: notes.version, articleId: entry.articleId, kind: 'deleteEntry' })); } },
      ])} />
    </View>)}
  </View>;
}
