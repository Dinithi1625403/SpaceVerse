// Keep article details within the discovery tab navigation history.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../features/discovery/screens/HomeScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import { View } from 'react-native';
import ThemeToggle from '../components/ThemeToggle';
import LogoutButton from '../components/LogoutButton';
import { useTheme } from '../theme';
import type { HomeStackParamList } from './types';
const Stack = createNativeStackNavigator<HomeStackParamList>();
export default function HomeStack() {
 const { colors, ui } = useTheme();
 return <Stack.Navigator screenOptions={{ headerTitleStyle: ui.navTitle, headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, headerShadowVisible: false, headerRight: () => <View style={{ flexDirection: 'row', gap: 4 }}><ThemeToggle /><LogoutButton /></View>, headerBackButtonDisplayMode: 'minimal' }}>
  <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'orbit.' }} />
  <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
 </Stack.Navigator>;
}
