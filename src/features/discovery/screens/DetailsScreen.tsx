import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, Text, type ScrollViewInstance } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FavouritesStackParamList, HomeStackParamList } from '../../../navigation/types';
import FavouriteButton from '../../../components/FavouriteButton';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import AppButton from '../../../components/AppButton';
import ArticleImage from '../components/ArticleImage';
import ArticleState from '../components/ArticleState';
import { useGetArticleByIdQuery } from '../services/spaceAPI';
import { formatPublicationDate, safeArticleUrl } from '../utils/article';
import { useTheme } from '../../../theme';
import { useAppSelector } from '../../../store/hooks';
import { selectJournalEntry } from '../../journal/selectors';
import JournalSection from '../../journal/components/JournalSection';

type DetailsProps = NativeStackScreenProps<HomeStackParamList, 'Details'> | NativeStackScreenProps<FavouritesStackParamList, 'Details'>;
export default function DetailsScreen({ route, navigation }: DetailsProps) {
 const { ui } = useTheme();
  const id = route.params.id;
  const journalFirst = route.params.section === 'journal';
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [id, journalFirst]);
  const insets = useSafeAreaInsets();
  const validId = Number.isSafeInteger(id) && id > 0;
  const { currentData, isLoading, isFetching, isError, error, refetch } = useGetArticleByIdQuery(id, { skip: !validId });
  const savedArticle = useAppSelector((state) => state.favourites.articles.find((article) => article.id === id));
  const entry = useAppSelector((state) => selectJournalEntry(state, id));
  const item = currentData ?? savedArticle ?? (entry ? { id, title: entry.title, summary: 'Saved personal journal. Live article content is not available yet.' } : undefined);
  const [linkError, setLinkError] = useState<string>();
  const [opening, setOpening] = useState(false);
  const unavailable = !validId || (error && 'status' in error && error.status === 404);
  const url = safeArticleUrl(item?.url);
  async function openOriginal() {
    if (!url) return;
    setOpening(true);
    setLinkError(undefined);
    try { await Linking.openURL(url); }
    catch { setLinkError('Unable to open the article. Please try again.'); }
    finally { setOpening(false); }
  }
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={insets.top + 56}>
      <ScrollView ref={scroll} contentContainerStyle={ui.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        {validId && journalFirst && <>
          <Text style={ui.label}>{item?.title || 'Your saved article'}</Text>
          <JournalSection articleId={id} article={item} />
        </>}
        {!item ? unavailable ? <ArticleState title="Article unavailable" message="This story may have been removed." /> : isLoading || isFetching ?
          <ArticleState title="Opening your discovery" loading /> : isError ?
          <ArticleState title="Unable to load this story" message="Check your connection and try again." onRetry={() => { void refetch(); }} /> :
          <ArticleState title="Article unavailable" /> : <>
            <ArticleImage key={id} uri={item.image_url} title={item.title || 'Space article'} style={ui.hero} />
            <Text style={ui.label}>{item.news_site || 'Space news'}</Text>
            <Text style={ui.title}>{item.title || 'Untitled article'}</Text>
            <Text style={ui.body}>{formatPublicationDate(item.published_at)}</Text>
            <FavouritesStatus />
            <FavouriteButton article={item} />
            {validId && !journalFirst && <JournalSection articleId={id} article={item} />}
            <Text style={ui.body}>{item.summary || 'No summary is available. Read the original article for more information.'}</Text>
            {!currentData && isFetching && <Text style={ui.body}>Showing saved information while checking the latest article.</Text>}
            {isError && <ArticleState title="Live article could not be loaded" message="Your saved information and personal journal are still available." onRetry={() => { void refetch(); }} />}
            {url ? <AppButton title="Read original article" loading={opening} onPress={() => { void openOriginal(); }} /> : <Text style={ui.body}>Original article link unavailable.</Text>}
            {linkError && <Text accessibilityRole="alert" style={ui.error}>{linkError}</Text>}
          </>}
        {validId && !journalFirst && !item && <JournalSection articleId={id} article={item} />}
        <AppButton title="Back to discoveries" secondary onPress={() => navigation.goBack()} />
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
