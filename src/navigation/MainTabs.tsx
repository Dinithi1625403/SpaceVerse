import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import HomeStack from './HomeStack';
import FavouritesStack from './FavouritesStack';
import { useTheme } from '../theme';
import type { MainTabParamList } from './types';
const Tab = createBottomTabNavigator<MainTabParamList>();
export default function MainTabs() {
 const { colors } = useTheme();
 return <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.secondary, tabBarInactiveTintColor: colors.muted, tabBarActiveBackgroundColor: colors.elevated, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, elevation: 0 }, tabBarLabelStyle: { fontSize: 12, fontWeight: '600' }, tabBarItemStyle: { minHeight: 48, borderRadius: 14, marginHorizontal: 8 } }}>
  <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="home" color={color} size={size} /> }} />
  <Tab.Screen name="Favourites" component={FavouritesStack} options={{ headerShown: false, tabBarIcon: ({ color, size }) => <Feather name="heart" color={color} size={size} /> }} />
 </Tab.Navigator>;
}
