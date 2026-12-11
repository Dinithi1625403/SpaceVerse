import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../features/discovery/screens/HomeScreen';
import DetailsScreen from '../features/discovery/screens/DetailsScreen';
import LogoutButton from '../components/LogoutButton';
import { useAuth } from '../features/auth/AuthContext';
import type { HomeStackParamList } from './types';
const Stack = createNativeStackNavigator<HomeStackParamList>();
export default function HomeStack() {
 const { user } = useAuth();
 return <Stack.Navigator screenOptions={{ headerRight: () => <LogoutButton />, headerBackButtonDisplayMode: 'minimal' }}>
  <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Orbit ? ' + user?.firstName }} />
  <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Discovery' }} />
 </Stack.Navigator>;
}
