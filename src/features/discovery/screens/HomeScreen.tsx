import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../navigation/types';
import { useAppSelector } from '../../../store/hooks';
import { selectAuthUser } from '../../auth/authSlice';
import SpaceCard from '../../../components/SpaceCard';
import { sampleDiscoveries } from '../data/sampleDiscoveries';
import { ui } from '../../../theme';
export default function HomeScreen({ navigation }: NativeStackScreenProps<HomeStackParamList, 'Home'>) {
 const user = useAppSelector(selectAuthUser);
 return <SafeAreaView style={ui.screen} edges={['left', 'right']}><ScrollView contentContainerStyle={ui.content}>
  <Text style={ui.label}>YOUR DAILY PERSPECTIVE</Text>
  <Text style={ui.title}>Stay curious,{ '\n' }{user?.firstName}.</Text>
  <Text style={ui.body}>A little closer to the extraordinary.</Text>
  <Text style={ui.heading}>Beyond the everyday</Text>
  <Text style={ui.body}>Curated sample discoveries ? Live news coming later</Text>
  {sampleDiscoveries.map(item => <SpaceCard key={item.id} item={item} onPress={() => navigation.navigate('Details', { id: item.id })} />)}
 </ScrollView></SafeAreaView>;
}
