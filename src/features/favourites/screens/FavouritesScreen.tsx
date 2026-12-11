import { Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../../../navigation/types';
import AppButton from '../../../components/AppButton';
import { colors, ui } from '../../../theme';
export default function FavouritesScreen({ navigation }: BottomTabScreenProps<MainTabParamList, 'Favourites'>) {
 return <SafeAreaView style={ui.screen} edges={['left', 'right']}><ScrollView contentContainerStyle={[ui.content, { flexGrow: 1, justifyContent: 'center' }]}>
  <View style={[ui.panel, { alignItems: 'center' }]}><Feather name="heart" size={48} color={colors.secondary} />
   <Text style={ui.heading}>A space for your favourites</Text>
   <Text style={[ui.body, { textAlign: 'center' }]}>Your collection starts with curiosity. Saving discoveries will arrive in a future lesson.</Text>
   <AppButton title="Explore discoveries" onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })} />
  </View>
 </ScrollView></SafeAreaView>;
}
