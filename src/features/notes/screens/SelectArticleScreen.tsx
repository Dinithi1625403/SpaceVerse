// Choose a saved article before creating or reopening its personal entry.
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList, NotesStackParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import AppButton from '../../../components/AppButton';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import { selectAllFavourites, selectFavouritesReady } from '../../favourites/favouritesSlice';

type Props = CompositeScreenProps<NativeStackScreenProps<NotesStackParamList, 'AddNote'>, BottomTabScreenProps<MainTabParamList, 'NotesTab'>>;
export default function SelectArticleScreen({ navigation }: Props) {
  const { ui } = useTheme();
  const articles = useAppSelector(selectAllFavourites);
  const ready = useAppSelector(selectFavouritesReady);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}><FlatList data={articles} contentContainerStyle={ui.content} keyExtractor={(item) => String(item.id)}
    ListHeaderComponent={<View style={{ gap: 16, marginBottom: 16 }}><Text style={ui.title}>Choose a favourite</Text><Text style={ui.body}>One personal entry per article. Existing content opens for editing.</Text><FavouritesStatus /></View>}
    ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
    renderItem={({ item }) => <View style={ui.panel}><Text style={ui.cardTitle}>{item.title || 'Untitled article'}</Text><AppButton title="Add or Edit Note" icon="edit-3" onPress={() => navigation.navigate('NoteEditor', { id: item.id })} /></View>}
    ListEmptyComponent={ready ? <View style={ui.state}><Text style={ui.heading}>Save a discovery first</Text><Text style={ui.body}>Add an article to Favourites, then return here to create Notes & Photos.</Text><AppButton title="Explore Articles" onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })} /></View> : undefined}
  /></SafeAreaView>;
}
