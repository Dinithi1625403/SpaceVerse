import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { spacing, useTheme } from '../theme';
import type { SpaceArticle } from '../features/discovery/types/article';
import ArticleImage from '../features/discovery/components/ArticleImage';
import { formatPublicationDate } from '../features/discovery/utils/article';
import FavouriteButton from './FavouriteButton';

type SpaceCardProps = { item: SpaceArticle; onPress: () => void; children?: ReactNode };
export default function SpaceCard({ item, onPress, children }: SpaceCardProps) {
 const { colors, ui } = useTheme();
 return <View style={[ui.panel, { padding: 0, overflow: 'hidden' }]}>
  <Pressable accessibilityRole="button" accessibilityLabel={'Explore ' + (item.title || 'space article')} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
   <ArticleImage uri={item.image_url} title={item.title || 'Space article'} style={{ width: '100%', height: 190 }} />
   <View style={{ padding: spacing.lg, gap: spacing.sm }}>
    <Text style={ui.label}>{item.news_site || 'Space news'}</Text><Text style={ui.heading}>{item.title || 'Untitled article'}</Text>
    <Text style={ui.body}>{formatPublicationDate(item.published_at)}</Text>
    <Text style={ui.body} numberOfLines={2}>{item.summary || 'Open this story to learn more.'}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}><Text style={{ color: colors.secondary, fontSize: 16 }}>Explore story</Text><Feather name="arrow-up-right" size={20} color={colors.secondary} /></View>
   </View>
  </Pressable>
  <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, alignItems: 'flex-start' }}>
   <FavouriteButton article={item} />
  </View>
  {children && <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>{children}</View>}
 </View>;
}
