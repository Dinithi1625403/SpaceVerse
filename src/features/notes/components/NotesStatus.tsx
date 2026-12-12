// Surface note restoration errors and photo cleanup warnings with recovery actions.
import { useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import { requestNotesHydration } from '../notesSlice';
import { changeNotes } from '../services/notesActions';

export default function NotesStatus() {
 const { colors, ui } = useTheme();
  const dispatch = useAppDispatch();
  const notes = useAppSelector((state) => state.notes);
  const userId = notes.userId;
  const [settingsError, setSettingsError] = useState('');
  if (notes.hydration === 'ready' && !notes.busy && !notes.error && !notes.warning && !settingsError) return null;
  return <View style={ui.panel} accessibilityLiveRegion="polite">
    {notes.hydration === 'loading' || notes.hydration === 'idle' ? <>
      <ActivityIndicator color={colors.secondary} accessibilityLabel="Restoring personal notes" />
      <Text style={ui.body}>Restoring your personal notes and photographs...</Text>
    </> : notes.hydration === 'error' ? <>
      <Text style={ui.heading}>Unable to restore your notes</Text>
      <Text style={ui.error}>{notes.error}</Text>
      <AppButton title="Retry notes" onPress={() => dispatch(requestNotesHydration())} />
    </> : <>
      {notes.busy && <><ActivityIndicator color={colors.secondary} /><Text style={ui.body}>Processing your notes change...</Text></>}
      {notes.error && <Text style={ui.error}>{notes.error} Try the action again when ready.</Text>}
      {notes.warning && <Text style={ui.body}>{notes.warning}</Text>}
      {(notes.warning || notes.error?.includes('unused photo')) && userId !== null && <AppButton title="Retry photo cleanup" disabled={notes.busy} onPress={() => { void dispatch(changeNotes({ kind: 'cleanup', articleId: 0, userId, version: notes.version })); }} />}
      {notes.canOpenSettings && <AppButton title="Open Settings" secondary onPress={() => { void Linking.openSettings().catch(() => setSettingsError('Could not open Settings. Open your phone settings and allow Camera for Orbit or Expo Go.')); }} />}
      {!!settingsError && <Text style={ui.error}>{settingsError}</Text>}
    </>}
  </View>;
}
