// Combine article details and source links with favourites and personal notes.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FavouritesStackParamList, HomeStackParamList, NotesStackParamList } from '../../../navigation/types';
import FavouriteButton from '../../../components/FavouriteButton';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import AppButton from '../../../components/AppButton';
import ArticleImage from '../components/ArticleImage';
import ArticleState from '../components/ArticleState';
import { useGetArticleByIdQuery } from '../services/spaceAPI';
import { formatPublicationDate, safeArticleUrl } from '../utils/article';
import { useTheme } from '../../../theme';
import { useAppSelector } from '../../../store/hooks';
import { selectNoteByArticleId } from '../../notes/notesSelectors';
import NotesSection from '../../notes/components/NotesSection';

type DetailsProps = NativeStackScreenProps<HomeStackParamList, 'Details'> | NativeStackScreenProps<FavouritesStackParamList, 'Details'> | NativeStackScreenProps<NotesStackParamList, 'Details'>;
export default function DetailsScreen({ route, navigation }: DetailsProps) {
 const { colors, ui } = useTheme();
  const id = route.params.id;
  const notesFirst = route.params.section === 'notes';
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [id, notesFirst]);
  const insets = useSafeAreaInsets();
  const validId = Number.isSafeInteger(id) && id > 0;
  const { currentData, isLoading, isFetching, isError, error, refetch } = useGetArticleByIdQuery(id, { skip: !validId });
  const savedArticle = useAppSelector((state) => state.favourites.articles.find((article) => article.id === id));
  const entry = useAppSelector((state) => selectNoteByArticleId(state, id));
  const item = currentData ?? savedArticle ?? (entry ? { id, title: entry.title, summary: 'Saved personal notes. Live article content is not available yet.' } : undefined);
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
        {validId && notesFirst && <>
          <Text style={ui.label}>{item?.title || 'Your saved article'}</Text>
          <NotesSection articleId={id} article={item} />
        </>}
        {!item ? unavailable ? <ArticleState title="Article unavailable" message="This story may have been removed." /> : isLoading || isFetching ?
          <ArticleState title="Opening your discovery" loading /> : isError ?
          <ArticleState title="Unable to load this story" message="Check your connection and try again." onRetry={() => { void refetch(); }} /> :
          <ArticleState title="Article unavailable" /> : <>
            <ArticleImage key={id} uri={item.image_url} title={item.title || 'Space article'} style={ui.hero} />
            <View style={ui.row}><View style={ui.badge}><Text style={ui.badgeText}>{item.news_site || 'Space news'}</Text></View><Feather name="clock" size={16} color={colors.muted} accessible={false} /><Text style={ui.caption}>{formatPublicationDate(item.published_at)}</Text></View>
            <Text accessibilityRole="header" style={ui.title}>{item.title || 'Untitled article'}</Text>
            <FavouritesStatus />
            <FavouriteButton article={item} />
            {validId && !notesFirst && <NotesSection articleId={id} article={item} />}
            <View style={{ gap: 8 }}><Text style={ui.label}>THE STORY</Text><Text style={ui.reading}>{item.summary || 'No summary is available. Read the original article for more information.'}</Text></View>
            {!currentData && isFetching && <Text style={ui.body}>Showing saved information while checking the latest article.</Text>}
            {isError && <ArticleState title="Live article could not be loaded" message="Your saved information and personal notes are still available." onRetry={() => { void refetch(); }} />}
            {url ? <AppButton title="Read original article" icon="external-link" loading={opening} onPress={() => { void openOriginal(); }} /> : <Text style={ui.body}>Original article link unavailable.</Text>}
            {linkError && <Text accessibilityRole="alert" style={ui.error}>{linkError}</Text>}
          </>}
        {validId && !notesFirst && !item && <NotesSection articleId={id} article={item} />}
        <AppButton title="Back to discoveries" icon="arrow-left" secondary onPress={() => navigation.goBack()} />
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
