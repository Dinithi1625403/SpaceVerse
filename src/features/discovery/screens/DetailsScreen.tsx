import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../navigation/types';
import AppButton from '../../../components/AppButton';
import { sampleDiscoveries } from '../data/sampleDiscoveries';
import { ui } from '../../../theme';
export default function DetailsScreen({ route, navigation }: NativeStackScreenProps<HomeStackParamList, 'Details'>) {
 const item = sampleDiscoveries.find(entry => entry.id === route.params.id);
 if (!item) return <View style={[ui.screen, ui.content]}><Text style={ui.heading}>Discovery not found</Text><AppButton title="Back" onPress={() => navigation.goBack()} /></View>;
 return <SafeAreaView style={ui.screen} edges={['left', 'right']}><ScrollView contentContainerStyle={ui.content}>
  <Image source={item.image} style={ui.hero} accessibilityLabel={item.title} />
  <Text style={ui.label}>{item.category}</Text><Text style={ui.title}>{item.title}</Text>
  <Text style={ui.body}>{item.description}</Text><Text style={ui.body}>Image: {item.credit}</Text>
  <View style={ui.panel}><Text style={ui.heading}>Make space for your thoughts</Text><Text style={ui.body}>Personal notes, photos and saved favourites are planned for a later lesson.</Text></View>
  <AppButton title="Back to discoveries" secondary onPress={() => navigation.goBack()} />
 </ScrollView></SafeAreaView>;
}
