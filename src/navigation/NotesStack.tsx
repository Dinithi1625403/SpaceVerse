// Group the notes list, article selection, editor, and article details in one stack.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NotesStackParamList } from './types';
import NotesScreen from '../features/notes/screens/NotesScreen';
import SelectArticleScreen from '../features/notes/screens/SelectArticleScreen';
import NoteEditorScreen from '../features/notes/screens/NoteEditorScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import { useTheme } from '../theme';
const Stack = createNativeStackNavigator<NotesStackParamList>();
export default function NotesStack() {
  const { colors, ui } = useTheme();
  return <Stack.Navigator screenOptions={{ headerTitleStyle: ui.navTitle, headerTintColor: colors.text, headerStyle: { backgroundColor: colors.background }, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
    <Stack.Screen name="NotesList" component={NotesScreen} options={{ title: 'Notes' }} />
    <Stack.Screen name="AddNote" component={SelectArticleScreen} options={{ title: 'Add Note' }} />
    <Stack.Screen name="NoteEditor" component={NoteEditorScreen} options={{ title: 'Notes & Photos' }} />
    <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
  </Stack.Navigator>;
}
