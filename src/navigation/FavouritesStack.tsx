import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FavouritesScreen from '../features/favourites/screens/FavouritesScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import LogoutButton from '../components/LogoutButton';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();
export default function FavouritesStack() {
  return <Stack.Navigator screenOptions={{ headerRight: () => <LogoutButton />, headerBackButtonDisplayMode: 'minimal' }}>
    <Stack.Screen name="FavouritesList" component={FavouritesScreen} options={{ title: 'Favourites' }} />
    <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
  </Stack.Navigator>;
}
