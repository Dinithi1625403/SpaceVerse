// Browse saved articles and surface retained personal notes alongside favourites.
import { FlatList, Text, View } from 'react-native';
import { useMemo, useState } from 'react';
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
import NotesPreview from '../../notes/components/NotesPreview';
import NotesStatus from '../../notes/components/NotesStatus';
import RetainedNotes from '../../notes/components/RetainedNotes';
import FavouritesStatus from '../components/FavouritesStatus';
import SearchBar from '../../../components/SearchBar';
import { filterArticles } from '../../discovery/utils/search';

type Props = CompositeScreenProps<NativeStackScreenProps<FavouritesStackParamList, 'FavouritesList'>, BottomTabScreenProps<MainTabParamList, 'FavouritesTab'>>;
export default function FavouritesScreen({ navigation }: Props) {
 const { colors, ui } = useTheme();
  const articles = useAppSelector(selectAllFavourites);
  const count = useAppSelector(selectFavouritesCount);
  const ready = useAppSelector(selectFavouritesReady);
  const [search, setSearch] = useState('');
  const visible = useMemo(() => filterArticles(articles, search), [articles, search]);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}>
    <FlatList
      data={visible}
      keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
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
        <NotesStatus />
        <SearchBar label="Search favourites" value={search} onChange={setSearch} placeholder="Title, summary or source" />
      </View>}
      renderItem={({ item }) => <SpaceCard item={item} onPress={() => navigation.navigate('Details', { id: item.id })}><NotesPreview articleId={item.id} onPress={() => navigation.navigate('Details', { id: item.id, section: 'notes' })} /></SpaceCard>}
      ListFooterComponent={<RetainedNotes onOpen={(id) => navigation.navigate('Details', { id })} />}
      ListEmptyComponent={ready ? <View style={[ui.state, { alignItems: 'center' }]}>
        <View style={ui.iconWell}><Feather name="heart" size={28} color={colors.secondary} accessible={false} /></View>
        <Text style={ui.heading}>{articles.length ? 'No matching favourites' : 'Keep a little wonder'}</Text>
        <Text style={[ui.body, { textAlign: 'center' }]}>{articles.length ? 'Try another search to find your saved discovery.' : 'No articles saved yet. Tap Save on any story to add it to your collection.'}</Text>
        <AppButton title="Explore Articles" icon="compass" onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })} />
      </View> : undefined}
    />
  </SafeAreaView>;
}
