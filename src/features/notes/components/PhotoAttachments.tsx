// Coordinate attachment selection, preview, and removal for the active note target.
import { useState } from 'react';
import { Alert, Image, Modal, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { radius, spacing, useTheme } from '../../../theme';
import { selectArticlePhotos } from '../notesSelectors';
import { changeNotes } from '../services/notesActions';
import { resolvePhotoUri } from '../services/photoStorage';
import { ACCOUNT_PHOTO_LIMIT, PHOTO_LIMIT, type NoteTarget, type PhotoAttachment } from '../notesTypes';

function PhotoTile({ photo, target, editable, busy, onPreview }: { photo: PhotoAttachment; target: NoteTarget; editable: boolean; busy: boolean; onPreview: (uri: string) => void }) {
 const { colors, ui } = useTheme();
  const dispatch = useAppDispatch();
  const [broken, setBroken] = useState(false);
  const uri = resolvePhotoUri(target.userId, target.articleId, photo);
  return <View style={ui.photoTile}>
    <Pressable accessibilityRole="button" accessibilityLabel="Preview personal photograph" disabled={!uri || broken} onPress={() => { if (uri) onPreview(uri); }} style={{ minHeight: 120, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.placeholder, justifyContent: 'center' }}>
      {uri && !broken ? <Image source={{ uri }} style={ui.photo} onError={() => setBroken(true)} accessibilityLabel="Personal photograph" /> : <View style={{ padding: spacing.md, gap: spacing.sm }}><Feather name="image" size={24} color={colors.muted} /><Text style={ui.body}>Photo unavailable. Remove it and attach a new copy.</Text></View>}
    </Pressable>
    {editable && <AppButton title="Remove photo" icon="trash-2" secondary destructive disabled={busy} onPress={() => Alert.alert('Remove photograph?', 'Only Orbit\'s copy will be removed. The original in your gallery will stay.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => { void dispatch(changeNotes({ ...target, kind: 'removePhoto', photoId: photo.id })); } },
    ])} />}
  </View>;
}
export default function PhotoAttachments({ target, editable }: { target: NoteTarget; editable: boolean }) {
 const { colors, ui } = useTheme();
  const dispatch = useAppDispatch();
  const photos = useAppSelector((state) => selectArticlePhotos(state, target.articleId));
  const busy = useAppSelector((state) => state.notes.busy);
  const total = useAppSelector((state) => Object.values(state.notes.entries).reduce((sum, entry) => sum + entry.photos.length, 0));
  const [preview, setPreview] = useState<string>();
  const [previewError, setPreviewError] = useState(false);
  const disabled = busy || photos.length >= PHOTO_LIMIT || total >= ACCOUNT_PHOTO_LIMIT;
  return <View style={ui.panel}>
    <View style={ui.row}><Feather name="image" size={20} color={colors.secondary} accessible={false} /><Text style={ui.cardTitle}>My Photos</Text></View>
    <Text style={ui.caption}>{photos.length}/{PHOTO_LIMIT} photographs - {total}/{ACCOUNT_PHOTO_LIMIT} across this account</Text>
    <Text style={ui.caption}>Up to four JPG, PNG or WebP photos per article, 8 MB each. Remove a photo to replace it.</Text>
    {photos.length === 0 && <View style={{ gap: spacing.sm, alignItems: 'center', paddingVertical: spacing.md }}><View style={ui.iconWell}><Feather name="camera" size={24} color={colors.secondary} accessible={false} /></View><Text style={[ui.body, { textAlign: 'center' }]}>Capture a moment or choose a photograph that connects you to this discovery.</Text></View>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
      {photos.map((photo) => <PhotoTile key={photo.id} photo={photo} target={target} editable={editable} busy={busy} onPreview={(uri) => { setPreviewError(false); setPreview(uri); }} />)}
    </View>
    {editable && <View style={ui.row}>
      <View style={{ flexGrow: 1, flexBasis: 120 }}><AppButton title="Camera" icon="camera" disabled={disabled} onPress={() => { void dispatch(changeNotes({ ...target, kind: 'addPhoto', source: 'camera' })); }} /></View>
      <View style={{ flexGrow: 1, flexBasis: 120 }}><AppButton title="Gallery" icon="image" secondary disabled={disabled} onPress={() => { void dispatch(changeNotes({ ...target, kind: 'addPhoto', source: 'gallery' })); }} /></View>
    </View>}
    <Modal visible={!!preview} transparent={false} animationType="none" onRequestClose={() => setPreview(undefined)}>
      <SafeAreaView style={[ui.screen, { backgroundColor: colors.modal }]} edges={['top', 'bottom', 'left', 'right']}><View style={{ flex: 1, padding: spacing.md, gap: spacing.md }}>
        {previewError && <Text style={ui.body}>This photograph is unavailable or damaged. Close the preview and attach a new copy.</Text>}
        {preview && !previewError && <Image source={{ uri: preview }} onError={() => setPreviewError(true)} resizeMode="contain" style={{ flex: 1 }} accessibilityLabel="Full-size personal photograph" />}
        <AppButton title="Close photograph" icon="x" onPress={() => setPreview(undefined)} />
      </View></SafeAreaView>
    </Modal>
  </View>;
}
