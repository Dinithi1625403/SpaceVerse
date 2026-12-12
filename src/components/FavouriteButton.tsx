import { Feather } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';
import type { SpaceArticle } from '../features/discovery/types/article';
import { selectFavouritesReady, selectIsFavourite, toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { colors, radius, spacing } from '../theme';

export default function FavouriteButton({ article }: { article: SpaceArticle }) {
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) => selectIsFavourite(state, article.id));
  const ready = useAppSelector(selectFavouritesReady);
  const title = article.title || 'this article';
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={saved ? `Remove ${title} from favourites` : `Save ${title} to favourites`}
    accessibilityHint={ready ? undefined : 'Favourites must finish restoring before they can be changed.'}
    accessibilityState={{ selected: saved, disabled: !ready }}
    disabled={!ready}
    onPress={() => dispatch(toggleFavourite(article))}
    style={({ pressed }) => ({
      minWidth: 48, minHeight: 48, paddingHorizontal: spacing.md,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm,
      borderRadius: radius.sm, backgroundColor: saved ? colors.elevated : colors.surface,
      borderWidth: 1, borderColor: saved ? colors.secondary : colors.border,
      opacity: !ready || pressed ? 0.6 : 1,
    })}
  >
    <Feather name="heart" size={20} color={saved ? colors.secondary : colors.muted} />
    <Text style={{ color: saved ? colors.secondary : colors.text }}>{saved ? 'Saved' : 'Save'}</Text>
  </Pressable>;
}
