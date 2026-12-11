import { Image, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, spacing, ui } from '../theme';
import type { Discovery } from '../features/discovery/data/sampleDiscoveries';
type SpaceCardProps = { item: Discovery; onPress: () => void };
export default function SpaceCard({ item, onPress }: SpaceCardProps) {
 return <Pressable accessibilityRole="button" accessibilityLabel={'Explore ' + item.title} onPress={onPress} style={({ pressed }) => [ui.panel, { padding: 0, overflow: 'hidden', opacity: pressed ? 0.8 : 1 }]}>
  <Image source={item.image} style={{ width: '100%', height: 190 }} accessibilityLabel={item.title} />
  <View style={{ padding: spacing.lg, gap: spacing.sm }}>
   <Text style={ui.label}>{item.category}</Text><Text style={ui.heading}>{item.title}</Text>
   <Text style={ui.body} numberOfLines={2}>{item.description}</Text>
   <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}><Text style={{ color: colors.secondary, fontSize: 16 }}>Explore story</Text><Feather name="arrow-up-right" size={20} color={colors.secondary} /></View>
  </View>
 </Pressable>;
}
