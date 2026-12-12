import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { FavouritesStackParamList, MainTabParamList } from '../../../navigation/types';
import AppButton from '../../../components/AppButton';
import SpaceCard from '../../../components/SpaceCard';
import { useAppSelector } from '../../../store/hooks';
import { spacing, useTheme } from '../../../theme';
import { selectAllFavourites, selectFavouritesCount, selectFavouritesReady } from '../favouritesSlice';
import JournalPreview from '../../journal/components/JournalPreview';
import JournalStatus from '../../journal/components/JournalStatus';
import RetainedJournal from '../../journal/components/RetainedJournal';
import FavouritesStatus from '../components/FavouritesStatus';

type Props = CompositeScreenProps<NativeStackScreenProps<FavouritesStackParamList, 'FavouritesList'>, BottomTabScreenProps<MainTabParamList, 'Favourites'>>;
export default function FavouritesScreen({ navigation }: Props) {
 const { colors, ui } = useTheme();
  const articles = useAppSelector(selectAllFavourites);
  const count = useAppSelector(selectFavouritesCount);
  const ready = useAppSelector(selectFavouritesReady);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}>
    <FlatList
      data={articles}
      keyExtractor={(article) => String(article.id)}
      contentContainerStyle={ui.content}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={<View style={{ gap: spacing.md, marginBottom: spacing.md }}>
        <View style={[ui.panel, { backgroundImage: colors.gradient }]}>
          <View style={ui.row}><View style={ui.iconWell}><Feather name="heart" size={26} color={colors.secondary} accessible={false} /></View><Text style={[ui.label, { flexShrink: 1 }]}>YOUR CORNER OF THE COSMOS</Text></View>
          <Text accessibilityRole="header" style={ui.title}>My Favourites</Text>
          <Text style={ui.body}>Stories worth keeping. Thoughts that make them yours.</Text>
          {ready && <View style={ui.badge}><Text style={ui.badgeText}>{count} saved {count === 1 ? 'article' : 'articles'}</Text></View>}
        </View>
        <FavouritesStatus />
        <JournalStatus />
      </View>}
      renderItem={({ item }) => <SpaceCard item={item} onPress={() => navigation.navigate('Details', { id: item.id })}><JournalPreview articleId={item.id} onPress={() => navigation.navigate('Details', { id: item.id, section: 'journal' })} /></SpaceCard>}
      ListFooterComponent={<RetainedJournal onOpen={(id) => navigation.navigate('Details', { id })} />}
      ListEmptyComponent={ready ? <View style={[ui.state, { alignItems: 'center' }]}>
        <View style={ui.iconWell}><Feather name="heart" size={28} color={colors.secondary} accessible={false} /></View>
        <Text style={ui.heading}>Keep a little wonder</Text>
        <Text style={[ui.body, { textAlign: 'center' }]}>No articles saved yet. Tap Save on any story to add it to your collection.</Text>
        <AppButton title="Explore Articles" icon="compass" onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })} />
      </View> : undefined}
    />
  </SafeAreaView>;
}
