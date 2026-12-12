import { useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import { requestJournalHydration } from '../journalSlice';
import { changeJournal } from '../services/journalActions';

export default function JournalStatus() {
 const { colors, ui } = useTheme();
  const dispatch = useAppDispatch();
  const journal = useAppSelector((state) => state.journal);
  const userId = journal.userId;
  const [settingsError, setSettingsError] = useState('');
  if (journal.hydration === 'ready' && !journal.busy && !journal.error && !journal.warning && !settingsError) return null;
  return <View style={ui.panel} accessibilityLiveRegion="polite">
    {journal.hydration === 'loading' || journal.hydration === 'idle' ? <>
      <ActivityIndicator color={colors.secondary} accessibilityLabel="Restoring personal journal" />
      <Text style={ui.body}>Restoring your personal notes and photographs...</Text>
    </> : journal.hydration === 'error' ? <>
      <Text style={ui.heading}>Unable to restore your journal</Text>
      <Text style={ui.error}>{journal.error}</Text>
      <AppButton title="Retry journal" onPress={() => dispatch(requestJournalHydration())} />
    </> : <>
      {journal.busy && <><ActivityIndicator color={colors.secondary} /><Text style={ui.body}>Processing your journal change...</Text></>}
      {journal.error && <Text style={ui.error}>{journal.error} Try the action again when ready.</Text>}
      {journal.warning && <Text style={ui.body}>{journal.warning}</Text>}
      {(journal.warning || journal.error?.includes('unused photo')) && userId !== null && <AppButton title="Retry photo cleanup" disabled={journal.busy} onPress={() => { void dispatch(changeJournal({ kind: 'cleanup', articleId: 0, userId, version: journal.version })); }} />}
      {journal.canOpenSettings && <AppButton title="Open Settings" secondary onPress={() => { void Linking.openSettings().catch(() => setSettingsError('Could not open Settings. Open your phone settings and allow Camera for Orbit or Expo Go.')); }} />}
      {!!settingsError && <Text style={ui.error}>{settingsError}</Text>}
    </>}
  </View>;
}
