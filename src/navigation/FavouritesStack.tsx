// Keep saved articles and their details within the favourites tab navigation history.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FavouritesScreen from '../features/favourites/screens/FavouritesScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import { View } from 'react-native';
import ThemeToggle from '../components/ThemeToggle';
import LogoutButton from '../components/LogoutButton';
import type { FavouritesStackParamList } from './types';
import { useTheme } from '../theme';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();
export default function FavouritesStack() {
  const { colors, ui } = useTheme();
  return <Stack.Navigator screenOptions={{ headerTitleStyle: ui.navTitle, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, headerShadowVisible: false, headerRight: () => <View style={{ flexDirection: 'row', gap: 4 }}><ThemeToggle /><LogoutButton /></View>, headerBackButtonDisplayMode: 'minimal' }}>
    <Stack.Screen name="FavouritesList" component={FavouritesScreen} options={{ title: 'Favourites' }} />
    <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
  </Stack.Navigator>;
}
