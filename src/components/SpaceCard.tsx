// Present an article with a separate favourite action and optional personal content.
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { spacing, useTheme } from '../theme';
import type { SpaceArticle } from '../features/discovery/types/article';
import ArticleImage from '../features/discovery/components/ArticleImage';
import { formatPublicationDate } from '../features/discovery/utils/article';
import FavouriteButton from './FavouriteButton';

type SpaceCardProps = { item: SpaceArticle; onPress: () => void; children?: ReactNode; featured?: boolean };
export default function SpaceCard({ item, onPress, children, featured = false }: SpaceCardProps) {
 const { colors, ui } = useTheme();
 return <View style={[ui.card, { padding: spacing.sm }]}>
  <Pressable accessibilityRole="button" accessibilityLabel={'Explore ' + (item.title || 'space article')} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
   <ArticleImage uri={item.image_url} title={item.title || 'Space article'} style={[ui.cardImage, featured && { aspectRatio: 1.5 }]} />
   <View style={{ padding: spacing.md, gap: spacing.sm }}>
    {featured && <View style={ui.row}><Feather name="star" size={16} color={colors.secondary} accessible={false} /><Text style={ui.label}>IN THE SPOTLIGHT</Text></View>}
    <View style={ui.badge}><Text style={ui.badgeText} numberOfLines={1}>{item.news_site || 'Space news'}</Text></View>
    <Text style={featured ? ui.heading : ui.cardTitle} numberOfLines={3}>{item.title || 'Untitled article'}</Text>
    <View style={ui.row}><Feather name="clock" size={14} color={colors.muted} accessible={false} /><Text style={ui.caption}>{formatPublicationDate(item.published_at)}</Text></View>
    <Text style={ui.body} numberOfLines={2}>{item.summary || 'Open this story to learn more.'}</Text>
    <View style={ui.row}><Text style={ui.badgeText}>Explore story</Text><Feather name="arrow-up-right" size={18} color={colors.secondary} accessible={false} /></View>
   </View>
  </Pressable>
  <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.md, alignItems: 'flex-start' }}>
   <FavouriteButton article={item} />
  </View>
  {children && <View style={{ marginHorizontal: spacing.sm, padding: spacing.md, borderRadius: 16, backgroundColor: colors.notes, borderWidth: 1, borderColor: colors.border }}>{children}</View>}
 </View>;
}
