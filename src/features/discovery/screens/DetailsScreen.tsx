import { useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FavouritesStackParamList, HomeStackParamList } from '../../../navigation/types';
import FavouriteButton from '../../../components/FavouriteButton';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import AppButton from '../../../components/AppButton';
import ArticleImage from '../components/ArticleImage';
import ArticleState from '../components/ArticleState';
import { useGetArticleByIdQuery } from '../services/spaceAPI';
import { formatPublicationDate, safeArticleUrl } from '../utils/article';
import { ui } from '../../../theme';

type DetailsProps = NativeStackScreenProps<HomeStackParamList, 'Details'> | NativeStackScreenProps<FavouritesStackParamList, 'Details'>;
export default function DetailsScreen({ route, navigation }: DetailsProps) {
  const id = route.params.id;
  const validId = Number.isSafeInteger(id) && id > 0;
  const { currentData: item, isLoading, isFetching, isError, error, refetch } = useGetArticleByIdQuery(id, { skip: !validId });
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
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}><ScrollView contentContainerStyle={ui.content}>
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
        <Text style={ui.body}>{item.summary || 'No summary is available. Read the original article for more information.'}</Text>
        {isError && <ArticleState title="Could not update this story" onRetry={() => { void refetch(); }} />}
        {url ? <AppButton title="Read original article" loading={opening} onPress={() => { void openOriginal(); }} /> : <Text style={ui.body}>Original article link unavailable.</Text>}
        {linkError && <Text accessibilityRole="alert" style={ui.error}>{linkError}</Text>}
        <View style={ui.panel}><Text style={ui.heading}>Make space for your thoughts</Text><Text style={ui.body}>Personal notes and photo attachments are planned for the next lesson.</Text></View>
      </>}
    <AppButton title="Back to discoveries" secondary onPress={() => navigation.goBack()} />
  </ScrollView></SafeAreaView>;
}
