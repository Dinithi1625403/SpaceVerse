// Browse saved content with search, sorting, filters, and derived statistics.
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList, NotesStackParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import AppButton from '../../../components/AppButton';
import SearchBar from '../../../components/SearchBar';
import FilterChip from '../../../components/FilterChip';
import StatCard from '../../../components/StatCard';
import ArticleState from '../../discovery/components/ArticleState';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import NotesStatus from '../components/NotesStatus';
import NoteCard from '../components/NoteCard';
import { queryNotes, selectNoteEntries, selectNotesStats, type NotesFilter, type NotesSort } from '../notesSelectors';

type Props = CompositeScreenProps<NativeStackScreenProps<NotesStackParamList, 'NotesList'>, BottomTabScreenProps<MainTabParamList, 'NotesTab'>>;
export default function NotesScreen({ navigation }: Props) {
  const { ui } = useTheme();
  const entries = useAppSelector(selectNoteEntries);
  const stats = useAppSelector(selectNotesStats);
  const { userId, version, hydration } = useAppSelector((state) => state.notes);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<NotesSort>('Recently updated');
  const [filter, setFilter] = useState<NotesFilter>('All');
  const visible = useMemo(() => queryNotes(entries, search, sort, filter), [entries, search, sort, filter]);
  return <SafeAreaView style={ui.screen} edges={['left', 'right']}><FlatList
    data={visible} keyExtractor={(entry) => String(entry.articleId)} contentContainerStyle={ui.content}
    keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
    ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
    ListHeaderComponent={<View style={{ gap: 16, marginBottom: 16 }}>
      <Text style={ui.label}>PERSONAL DISCOVERIES</Text><Text accessibilityRole="header" style={ui.title}>My Notes</Text>
      <Text style={ui.body}>Capture your thoughts beyond the stars.</Text>
      <AppButton title="Add Note" icon="plus" onPress={() => navigation.navigate('AddNote')} />
      <NotesStatus /><FavouritesStatus />
      {hydration === 'ready' && <View style={ui.row}><StatCard label="Personal notes" value={stats.notes} /><StatCard label="Photographs" value={stats.photos} /><StatCard label="Articles with content" value={stats.articles} /></View>}
      <SearchBar label="Search Notes" value={search} onChange={setSearch} placeholder="Note text or article title" />
      <Text style={ui.label}>FILTER NOTES</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{(['All', 'With Photos', 'Text Only', 'Photos Only'] as const).map((label) => <FilterChip key={label} label={label} selected={filter === label} onPress={() => setFilter(label)} />)}</ScrollView>
      <Text style={ui.label}>SORT NOTES</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{(['Recently updated', 'Oldest updated', 'Article title'] as const).map((label) => <FilterChip key={label} label={label} selected={sort === label} onPress={() => setSort(label)} />)}</ScrollView>
    </View>}
    renderItem={({ item }) => userId === null ? null : <NoteCard entry={item} target={{ userId, version, articleId: item.articleId }} onEdit={() => navigation.navigate('NoteEditor', { id: item.articleId })} onArticle={() => navigation.navigate('Details', { id: item.articleId })} />}
    ListEmptyComponent={hydration === 'ready' ? entries.length ? <ArticleState title="No matching notes" message="Try another search or filter." /> : <View style={ui.state}><Text style={ui.heading}>No Notes Yet</Text><Text style={ui.body}>Your space notes start here. Save a space article and capture your thoughts, discoveries and photographs.</Text><AppButton title="Add Your First Note" icon="plus" onPress={() => navigation.navigate('AddNote')} /><AppButton title="Explore Articles" secondary onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })} /></View> : undefined}
  /></SafeAreaView>;
}
