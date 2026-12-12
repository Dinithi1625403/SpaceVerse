// Expose discovery, favourites, notes, and profile as primary navigation tabs.
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import HomeStack from './HomeStack';
import FavouritesStack from './FavouritesStack';
import NotesStack from './NotesStack';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import { useTheme } from '../theme';
import type { MainTabParamList } from './types';
const Tab = createBottomTabNavigator<MainTabParamList>();
export default function MainTabs() {
 const { colors } = useTheme();
 return <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.secondary, tabBarInactiveTintColor: colors.muted, tabBarActiveBackgroundColor: colors.elevated, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, elevation: 0 }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarItemStyle: { minHeight: 48, borderRadius: 14, marginHorizontal: 2 } }}>
  <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="home" color={color} size={size} /> }} />
  <Tab.Screen name="FavouritesTab" component={FavouritesStack} options={{ title: 'Favourites', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="heart" color={color} size={size} /> }} />
  <Tab.Screen name="NotesTab" component={NotesStack} options={{ title: 'Notes', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="edit-3" color={color} size={size} /> }} />
  <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="user" color={color} size={size} /> }} />
 </Tab.Navigator>;
}
