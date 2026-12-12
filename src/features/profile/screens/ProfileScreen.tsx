// Show the active profile alongside counts derived from saved favourites and notes.
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import { setTheme } from '../../../theme/themeSlice';
import { selectAuthUser } from '../../auth/authSlice';
import { selectNotesStats } from '../../notes/notesSelectors';
import NotesStatus from '../../notes/components/NotesStatus';
import FavouritesStatus from '../../favourites/components/FavouritesStatus';
import StatCard from '../../../components/StatCard';
import FilterChip from '../../../components/FilterChip';
import LogoutButton from '../../../components/LogoutButton';
import appConfig from '../../../../app.json';

export default function ProfileScreen() {
  const { colors, ui, mode } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const stats = useAppSelector(selectNotesStats);
  const saved = useAppSelector((state) => state.favourites.articles.length);
  const ready = useAppSelector((state) => state.favourites.hydration === 'ready' && state.notes.hydration === 'ready');
  const themeReady = useAppSelector((state) => state.theme.hydration === 'ready');
  return <SafeAreaView style={ui.screen} edges={['top', 'left', 'right']}><ScrollView contentContainerStyle={ui.content}>
    <Text style={ui.label}>ORBIT / YOUR ACCOUNT</Text><Text accessibilityRole="header" style={ui.title}>Profile</Text>
    <View style={[ui.panel, { backgroundImage: colors.gradient }]}>
      <View style={[ui.iconWell, { width: 72, height: 72, borderRadius: 24 }]}><Text style={ui.heading}>{(user?.firstName || user?.username || '?').slice(0, 1).toUpperCase()}</Text></View>
      <Text style={ui.heading}>{user?.firstName || user?.username}</Text><Text style={ui.body}>@{user?.username}</Text>
      <Text style={ui.caption}>Account ID: {user?.id}. Only your public profile is held in app state.</Text>
    </View>
    <Text style={ui.heading}>Your discoveries</Text><FavouritesStatus /><NotesStatus />
    {ready ? <View style={ui.row}><StatCard label="Saved articles" value={saved} /><StatCard label="Personal notes" value={stats.notes} /><StatCard label="Attached photographs" value={stats.photos} /></View> : <Text style={ui.body}>Statistics appear when saved content finishes restoring.</Text>}
    <View style={ui.panel}><Text style={ui.heading}>Appearance</Text><Text style={ui.body}>Selected: {mode === 'dark' ? 'Dark mode' : 'Light mode'}. Saved across restarts and logout.</Text>
      {themeReady ? <View style={ui.row}><FilterChip label="Dark mode" selected={mode === 'dark'} onPress={() => dispatch(setTheme('dark'))} /><FilterChip label="Light mode" selected={mode === 'light'} onPress={() => dispatch(setTheme('light'))} /></View> : <Text style={ui.body}>Restoring appearance…</Text>}
    </View>
    <View style={ui.panel}><Text style={ui.heading}>About Orbit</Text><Text style={ui.body}>Version {appConfig.expo.version}</Text><Text style={ui.body}>Discover the universe. Capture your thoughts.</Text><Text style={ui.body}>Spaceflight News API supplies live articles. React Native, Expo, Redux Toolkit and RTK Query power the app. Personal content is saved locally on this device.</Text><Text style={ui.caption}>IN3210 Mobile Applications Development — Assignment 2. Registration uses simulated DummyJSON accounts.</Text></View>
    <LogoutButton showLabel />
  </ScrollView></SafeAreaView>;
}
