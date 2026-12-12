import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../features/discovery/screens/HomeScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import { View } from 'react-native';
import ThemeToggle from '../components/ThemeToggle';
import LogoutButton from '../components/LogoutButton';
import { useAppSelector } from '../store/hooks';
import { selectAuthUser } from '../features/auth/authSlice';
import type { HomeStackParamList } from './types';
const Stack = createNativeStackNavigator<HomeStackParamList>();
export default function HomeStack() {
 const user = useAppSelector(selectAuthUser);
 return <Stack.Navigator screenOptions={{ headerRight: () => <View style={{ flexDirection: 'row' }}><ThemeToggle /><LogoutButton /></View>, headerBackButtonDisplayMode: 'minimal' }}>
  <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Orbit ? ' + user?.firstName }} />
  <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
 </Stack.Navigator>;
}
