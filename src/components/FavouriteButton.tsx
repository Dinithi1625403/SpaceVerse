// Toggle favourite state only after account favourites finish restoring.
import { Feather } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';
import { selectFavouritesReady, selectIsFavourite, toggleFavourite } from '../features/favourites/favouritesSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { radius, spacing, useTheme } from '../theme';

export default function FavouriteButton({ article }: { article: Parameters<typeof toggleFavourite>[0] }) {
 const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) =>
    selectIsFavourite(state as unknown as Parameters<typeof selectIsFavourite>[0], article.id)
  );
  const ready = useAppSelector((state) =>
    selectFavouritesReady(state as unknown as Parameters<typeof selectFavouritesReady>[0])
  );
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
      borderWidth: 1, borderColor: saved ? colors.favourite : colors.border,
      opacity: !ready || pressed ? 0.6 : 1,
    })}
  >
    <Feather name={saved ? 'check' : 'heart'} size={20} color={saved ? colors.favourite : colors.muted} accessible={false} />
    <Text style={{ color: saved ? colors.favourite : colors.text, fontWeight: '600' }}>{saved ? 'Saved' : 'Save'}</Text>
  </Pressable>;
}
