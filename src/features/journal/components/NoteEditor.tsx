import { useEffect, useRef, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { radius, spacing, useTheme } from '../../../theme';
import { selectPersonalNote } from '../selectors';
import { changeJournal } from '../services/journalActions';
import { matchesJournalSession, NOTE_LIMIT, type JournalTarget } from '../types';

export default function NoteEditor({ target, editable }: { target: JournalTarget; editable: boolean }) {
 const { colors, ui, isDark } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const note = useAppSelector((state) => selectPersonalNote(state, target.articleId));
  const busy = useAppSelector((state) => state.journal.busy);
  const active = useAppSelector((state) => matchesJournalSession(state, target));
  const [draft, setDraft] = useState(note);
  const [editing, setEditing] = useState(!note);
  const [feedback, setFeedback] = useState('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const dirty = editing && draft !== note;
  usePreventRemove(active && dirty, ({ data }) => {
    Alert.alert('Discard unsaved note?', 'Your draft has not been saved on this device.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
  async function save(deleting = false) {
    setFeedback('');
    if (!deleting && !draft.trim()) { setFeedback('Write a note before saving.'); return; }
    try {
      const result = await dispatch(changeJournal(deleting ? { ...target, kind: 'deleteNote' } : { ...target, kind: 'saveNote', note: draft })).unwrap();
      if (mounted.current && !result.canceled) {
        setDraft(result.entries?.[target.articleId]?.note ?? '');
        setEditing(false);
        setFeedback(deleting ? 'Note deleted from this device.' : 'Note saved on this device.');
      }
    } catch { if (mounted.current) setFeedback('Your note was not saved. Your draft is still here; check the error above and try again.'); }
  }
  function discardDraft() {
    const discard = () => { setDraft(note); setEditing(false); setFeedback(''); };
    if (dirty) Alert.alert('Discard draft?', 'Your saved note will stay unchanged.', [{ text: 'Keep editing', style: 'cancel' }, { text: 'Discard', style: 'destructive', onPress: discard }]);
    else discard();
  }
  return <View style={ui.panel}>
    <Text style={ui.heading}>My Personal Note</Text>
    {editable && editing ? <>
      <TextInput
        accessibilityLabel="Personal note"
        placeholder="What sparked your curiosity? Record a thought about this discovery."
        placeholderTextColor={colors.muted}
        keyboardAppearance={isDark ? 'dark' : 'light'} selectionColor={colors.primary}
        value={draft}
        onChangeText={(text) => { setDraft(text); setFeedback(''); }}
        multiline maxLength={NOTE_LIMIT} editable={!busy}
        textAlignVertical="top"
        style={{ minHeight: 150, color: colors.text, backgroundColor: colors.input, padding: spacing.md, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, fontSize: 16, lineHeight: 25 }}
      />
      <Text style={ui.body}>{draft.length}/{NOTE_LIMIT} characters{dirty ? ' - Unsaved draft' : ''}</Text>
      {!!draft.length && !draft.trim() && <Text style={ui.error}>A note needs more than spaces.</Text>}
      <AppButton title="Save Note" disabled={busy || !draft.trim()} onPress={() => { void save(); }} />
      <AppButton title="Cancel editing" secondary disabled={busy} onPress={discardDraft} />
    </> : <>
      <Text style={ui.body}>{note || (dirty ? 'Your unsaved draft is retained here. Save this article again to continue editing.' : 'No personal note yet.')}</Text>
      {editable && <AppButton title={note ? 'Edit Note' : 'Create Note'} secondary disabled={busy} onPress={() => { setDraft(note); setEditing(true); setFeedback(''); }} />}
    </>}
    {editable && !!note && <AppButton title="Delete Note" secondary disabled={busy} onPress={() => Alert.alert('Delete personal note?', 'This removes your saved text. Attached photographs will stay.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete Note', style: 'destructive', onPress: () => { void save(true); } },
    ])} />}
    {!!feedback && <Text style={ui.body} accessibilityLiveRegion="polite">{feedback}</Text>}
  </View>;
}
