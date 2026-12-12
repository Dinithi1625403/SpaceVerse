import { Text, View } from 'react-native';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import NoteEditor from './NoteEditor';
import PhotoAttachments from './PhotoAttachments';
import JournalStatus from './JournalStatus';

export default function JournalSection({ articleId }: { articleId: number }) {
 const { ui } = useTheme();
  const userId = useAppSelector((state) => state.journal.userId);
  const version = useAppSelector((state) => state.journal.version);
  const ready = useAppSelector((state) => state.journal.hydration === 'ready' && state.favourites.hydration === 'ready');
  const saved = useAppSelector((state) => selectIsFavourite(state, articleId));
  const target = userId !== null ? { userId, version, articleId } : null;
  return <View style={{ gap: spacing.md }}>
    <JournalStatus />
    {!saved && <View style={ui.panel}><Text style={ui.heading}>Make this discovery yours</Text><Text style={ui.body}>Save this article to favourites before adding or editing notes and photographs. Removing a favourite keeps its journal content.</Text></View>}
    {ready && target && <>
      <NoteEditor key={`note-${userId}-${version}-${articleId}`} target={target} editable={saved} />
      <PhotoAttachments key={`photos-${userId}-${version}-${articleId}`} target={target} editable={saved} />
    </>}
  </View>;
}
