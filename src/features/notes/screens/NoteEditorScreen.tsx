// Resolve the article from favourites or retained notes before opening its editor.
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NotesStackParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import ArticleImage from '../../discovery/components/ArticleImage';
import NotesSection from '../components/NotesSection';
import { selectNoteByArticleId } from '../notesSelectors';

export default function NoteEditorScreen({ route }: NativeStackScreenProps<NotesStackParamList, 'NoteEditor'>) {
  const { ui } = useTheme();
  const insets = useSafeAreaInsets();
  const id = route.params.id;
  const article = useAppSelector((state) => state.favourites.articles.find((item) => item.id === id));
  const entry = useAppSelector((state) => selectNoteByArticleId(state, id));
  const item = article ?? (entry ? { id, title: entry.title } : undefined);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={insets.top + 56}>
    <ScrollView contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <Text style={ui.heading}>{entry ? 'Edit Note' : 'Add Note'}</Text>
      {item && <><ArticleImage uri={item.image_url} title={item.title || 'Saved article'} style={[ui.cardImage, { aspectRatio: 2.5 }]} /><Text style={ui.cardTitle}>{item.title || 'Saved article'}</Text></>}
      {Number.isSafeInteger(id) && id > 0 ? <NotesSection articleId={id} article={item} /> : <Text style={ui.error}>This article ID is invalid.</Text>}
    </ScrollView>
  </KeyboardAvoidingView></SafeAreaView>;
}
