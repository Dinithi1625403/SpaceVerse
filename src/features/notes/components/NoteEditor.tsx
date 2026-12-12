// Manage the note draft and dispatch session-bound save and delete operations.
import { useEffect, useRef, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import { selectPersonalNote } from '../notesSelectors';
import { changeNotes } from '../services/notesActions';
import { matchesNotesSession, NOTE_LIMIT, type NoteTarget } from '../notesTypes';

export default function NoteEditor({ target, editable }: { target: NoteTarget; editable: boolean }) {
 const { colors, ui, isDark } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const note = useAppSelector((state) => selectPersonalNote(state, target.articleId));
  const busy = useAppSelector((state) => state.notes.busy);
  const active = useAppSelector((state) => matchesNotesSession(state, target));
  const [draft, setDraft] = useState(note);
  const [editing, setEditing] = useState(true);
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
      const result = await dispatch(changeNotes(deleting ? { ...target, kind: 'deleteNote' } : { ...target, kind: 'saveNote', note: draft })).unwrap();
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
    <View style={ui.row}><Feather name="edit-3" size={20} color={colors.secondary} accessible={false} /><Text style={ui.cardTitle}>Personal Notes</Text></View>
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
        style={ui.noteInput}
      />
      <Text style={[ui.caption, draft.length === NOTE_LIMIT && { color: colors.warning }]}>{draft.length}/{NOTE_LIMIT} characters{dirty ? ' - Unsaved draft' : ''}</Text>
      {!!draft.length && !draft.trim() && <Text style={ui.error}>A note needs more than spaces.</Text>}
      <AppButton title="Save Note" icon="check" disabled={busy || !draft.trim()} onPress={() => { void save(); }} />
      <AppButton title="Cancel editing" secondary disabled={busy} onPress={discardDraft} />
    </> : <>
      <Text style={ui.body}>{note || (dirty ? 'Your unsaved draft is retained here. Save this article again to continue editing.' : 'No personal note yet.')}</Text>
      {editable && <AppButton title={note ? 'Edit Note' : 'Create Note'} icon="edit-3" secondary disabled={busy} onPress={() => { setDraft(note); setEditing(true); setFeedback(''); }} />}
    </>}
    {editable && !!note && <AppButton title="Delete Note" icon="trash-2" destructive secondary disabled={busy} onPress={() => Alert.alert('Delete personal note?', 'This removes your saved text. Attached photographs will stay.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Delete Note', style: 'destructive', onPress: () => { void save(true); } },
    ])} />}
    {!!feedback && <Text style={ui.body} accessibilityLiveRegion="polite">{feedback}</Text>}
  </View>;
}
