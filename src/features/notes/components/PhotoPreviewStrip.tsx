// Resolve stored attachments into compact previews with unavailable-image fallbacks.
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import type { PhotoAttachment } from '../notesTypes';
import { resolvePhotoUri } from '../services/photoStorage';

export default function PhotoPreviewStrip({ userId, articleId, photos }: { userId: number; articleId: number; photos: PhotoAttachment[] }) {
  const { colors, ui } = useTheme();
  const [failed, setFailed] = useState<string[]>([]);
  if (!photos.length) return null;
  return <View style={ui.row}>{photos.slice(0, 3).map((photo) => {
    const uri = resolvePhotoUri(userId, articleId, photo);
    return uri && !failed.includes(photo.id) ? <Image key={photo.id} source={{ uri }} accessibilityLabel="Attached photo preview" onError={() => setFailed((items) => [...items, photo.id])} style={{ width: 64, height: 64, borderRadius: 12, backgroundColor: colors.placeholder }} /> : <Text key={photo.id} style={ui.caption}>Photo unavailable</Text>;
  })}</View>;
}
