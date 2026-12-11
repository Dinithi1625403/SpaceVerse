import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import HomeStack from './HomeStack';
import FavouritesScreen from '../features/favourites/screens/FavouritesScreen';
import LogoutButton from '../components/LogoutButton';
import { colors } from '../theme';
import type { MainTabParamList } from './types';
const Tab = createBottomTabNavigator<MainTabParamList>();
export default function MainTabs() {
 return <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.secondary, tabBarInactiveTintColor: colors.muted, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border }, tabBarItemStyle: { minHeight: 48 } }}>
  <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="home" color={color} size={size} /> }} />
  <Tab.Screen name="Favourites" component={FavouritesScreen} options={{ headerRight: () => <LogoutButton />, tabBarIcon: ({ color, size }) => <Feather name="heart" color={color} size={size} /> }} />
 </Tab.Navigator>;
}
