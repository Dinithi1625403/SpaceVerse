import { Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import type { SpaceArticle } from '../../discovery/types/article';
import { selectIsFavourite } from '../../favourites/favouritesSlice';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import FavouriteButton from '../../../components/FavouriteButton';
import NoteEditor from './NoteEditor';
import PhotoAttachments from './PhotoAttachments';
import JournalStatus from './JournalStatus';

export default function JournalSection({ articleId, article }: { articleId: number; article?: SpaceArticle }) {
  const { colors, ui } = useTheme();
  const userId = useAppSelector((state) => state.journal.userId);
  const version = useAppSelector((state) => state.journal.version);
  const favouritesReady = useAppSelector((state) => state.favourites.hydration === 'ready');
  const journalReady = useAppSelector((state) => state.journal.hydration === 'ready');
  const saved = useAppSelector((state) => selectIsFavourite(state, articleId));
  const target = userId !== null ? { userId, version, articleId } : null;
  return <View style={ui.journal}>
    <View style={ui.row}><View style={ui.iconWell}><Feather name="book-open" size={24} color={colors.secondary} accessible={false} /></View><View style={{ flex: 1, gap: spacing.xs }}><Text style={ui.label}>PERSONAL DISCOVERIES</Text><Text accessibilityRole="header" style={ui.heading}>My Space Journal</Text></View></View>
    <Text style={ui.body}>Personal Notes & Photos</Text>
    <JournalStatus />
    {!favouritesReady && <FavouritesStatus />}
    {favouritesReady && !saved && <View style={ui.panel}>
      <Text style={ui.cardTitle}>Save article to add notes and photos</Text>
      <Text style={ui.body}>Your existing personal content is retained when you remove a favourite.</Text>
      {article && <FavouriteButton article={article} />}
    </View>}
    {!journalReady && <Text style={ui.body}>Your editor and photos will appear here after your personal journal is restored. If restoration fails, use Retry journal above.</Text>}
    {journalReady && favouritesReady && target && <>
      <NoteEditor key={`note-${userId}-${version}-${articleId}`} target={target} editable={saved} />
      <PhotoAttachments key={`photos-${userId}-${version}-${articleId}`} target={target} editable={saved} />
    </>}
  </View>;
}
