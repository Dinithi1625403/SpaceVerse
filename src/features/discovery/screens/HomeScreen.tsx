import { useState } from 'react';
import { FlatList, RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { selectAuthUser } from '../../auth/authSlice';
import SpaceCard from '../../../components/SpaceCard';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import AppButton from '../../../components/AppButton';
import ArticleState from '../components/ArticleState';
import { ARTICLE_PAGE_SIZE, useGetArticlesQuery } from '../services/spaceAPI';
import { spacing, useTheme } from '../../../theme';

export default function HomeScreen({ navigation }: NativeStackScreenProps<HomeStackParamList, 'Home'>) {
 const { colors, ui } = useTheme();
  const user = useAppSelector(selectAuthUser);
  const [offset, setOffset] = useState(0);
  const { currentData: data, isLoading, isFetching, isError, refetch } = useGetArticlesQuery(offset);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}>
    <FlatList
      data={data?.results ?? []}
      contentContainerStyle={ui.content}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={isFetching && !!data} onRefresh={() => { void refetch(); }} tintColor={colors.secondary} colors={[colors.secondary]} progressBackgroundColor={colors.surface} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={<View style={{ gap: spacing.md, marginBottom: spacing.md }}>
        <View style={[ui.panel, { backgroundImage: colors.gradient, gap: spacing.sm }]}>
          <Text style={ui.label}>YOUR DAILY PERSPECTIVE</Text>
          <Text style={ui.body}>Welcome back, {user?.firstName || 'explorer'}.</Text>
          <Text accessibilityRole="header" style={ui.title}>Discover Space</Text>
          <Text style={ui.body}>Big ideas. New frontiers. Your next discovery starts here.</Text>
        </View>
        <FavouritesStatus />
        <Text accessibilityRole="header" style={ui.heading}>{offset === 0 ? 'Latest from space' : 'More discoveries'}</Text>
        {data && isError && <ArticleState title="Could not refresh" message="Your loaded stories are still available. Try again when connected." onRetry={() => { void refetch(); }} />}
      </View>}
      renderItem={({ item, index }) => <SpaceCard item={item} featured={offset === 0 && index === 0} onPress={() => navigation.navigate('Details', { id: item.id })} />}
      ListEmptyComponent={isLoading || isFetching ? <ArticleState title="Exploring the latest stories" loading /> : isError ?
        <ArticleState title="Unable to reach space news" message="Check your connection and try again." onRetry={() => { void refetch(); }} /> :
        <ArticleState title="A quiet moment in space" message="No stories are available right now. Pull down to check again." />}
      ListFooterComponent={<View style={{ gap: spacing.md, marginTop: spacing.md }}>
        {data && <Text style={ui.body}>Page {Math.floor(offset / ARTICLE_PAGE_SIZE) + 1}</Text>}
        {data?.next && <AppButton title="Next stories" disabled={isFetching} onPress={() => setOffset(offset + ARTICLE_PAGE_SIZE)} />}
        {offset > 0 && <AppButton title="Previous stories" secondary disabled={isFetching} onPress={() => setOffset(Math.max(0, offset - ARTICLE_PAGE_SIZE))} />}
      </View>}
    />
  </SafeAreaView>;
}
