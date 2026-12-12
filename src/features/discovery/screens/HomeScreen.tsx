// Browse paginated news with local search and filters over loaded articles.
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList, MainTabParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { selectAuthUser } from '../../auth/authSlice';
import SpaceCard from '../../../components/SpaceCard';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import AppButton from '../../../components/AppButton';
import ArticleState from '../components/ArticleState';
import { ARTICLE_PAGE_SIZE, useGetArticlesQuery } from '../services/spaceAPI';
import { spacing, useTheme } from '../../../theme';
import SearchBar from '../../../components/SearchBar';
import FilterChip from '../../../components/FilterChip';
import { categories, filterArticles, type ArticleCategory } from '../utils/search';

type Props = CompositeScreenProps<NativeStackScreenProps<HomeStackParamList, 'Home'>, BottomTabScreenProps<MainTabParamList, 'HomeTab'>>;
export default function HomeScreen({ navigation }: Props) {
 const { colors, ui } = useTheme();
  const user = useAppSelector(selectAuthUser);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('All');
  useEffect(() => { const timer = setTimeout(() => setDebounced(search), 250); return () => clearTimeout(timer); }, [search]);
  const { currentData: data, isLoading, isFetching, isError, refetch } = useGetArticlesQuery(offset);
  const articles = useMemo(() => filterArticles(data?.results ?? [], debounced, category), [data, debounced, category]);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}>
    <FlatList
      data={articles}
      keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
      contentContainerStyle={ui.content}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={isFetching && !!data} onRefresh={() => { void refetch(); }} tintColor={colors.secondary} colors={[colors.secondary]} progressBackgroundColor={colors.surface} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={<View style={{ gap: spacing.md, marginBottom: spacing.md }}>
        <View style={[ui.panel, { backgroundImage: colors.gradient, gap: spacing.sm }]}>
          <Text style={ui.label}>YOUR DAILY PERSPECTIVE</Text>
          <View style={[ui.row, { justifyContent: 'space-between' }]}><Text style={[ui.body, { flex: 1 }]}>Welcome back, {user?.firstName || 'explorer'}.</Text><Pressable accessibilityRole="button" accessibilityLabel="Open Profile" style={ui.iconWell} onPress={() => navigation.navigate('ProfileTab')}><Text style={ui.heading}>{(user?.firstName || user?.username || '?').slice(0, 1).toUpperCase()}</Text></Pressable></View>
          <Text accessibilityRole="header" style={ui.title}>Discover the Universe</Text>
          <Text style={ui.body}>Discover the universe. Capture your thoughts.</Text>
        </View>
        <FavouritesStatus />
        <SearchBar label="Search articles" value={search} onChange={setSearch} placeholder="Title, summary or news source" />
        <Text style={ui.caption}>Search and inferred keyword categories apply to the currently loaded page, not the entire news archive.</Text>
        {search !== debounced && <Text style={ui.caption} accessibilityLiveRegion="polite">Updating search…</Text>}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{categories.map((label) => <FilterChip key={label} label={label} selected={category === label} onPress={() => setCategory(label)} />)}</ScrollView>
        <Text accessibilityRole="header" style={ui.heading}>{offset === 0 ? 'Latest from space' : 'More discoveries'}</Text>
        {data && isError && <ArticleState title="Could not refresh" message="Your loaded stories are still available. Try again when connected." onRetry={() => { void refetch(); }} />}
      </View>}
      renderItem={({ item, index }) => <SpaceCard item={item} featured={offset === 0 && index === 0} onPress={() => navigation.navigate('Details', { id: item.id })} />}
      ListEmptyComponent={isLoading || isFetching ? <ArticleState title="Exploring the latest stories" loading /> : isError ?
        <ArticleState title="Unable to reach space news" message="Check your connection and try again." onRetry={() => { void refetch(); }} /> :
        <ArticleState title={data?.results.length ? 'No matching articles' : 'A quiet moment in space'} message={data?.results.length ? 'Try another search or category, or open the next page.' : 'No stories are available right now. Pull down to check again.'} />}
      ListFooterComponent={<View style={{ gap: spacing.md, marginTop: spacing.md }}>
        {data && <Text style={ui.body}>Page {Math.floor(offset / ARTICLE_PAGE_SIZE) + 1}</Text>}
        {data?.next && <AppButton title="Next stories" disabled={isFetching} onPress={() => setOffset(offset + ARTICLE_PAGE_SIZE)} />}
        {offset > 0 && <AppButton title="Previous stories" secondary disabled={isFetching} onPress={() => setOffset(Math.max(0, offset - ARTICLE_PAGE_SIZE))} />}
      </View>}
    />
  </SafeAreaView>;
}
