import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import SpaceCard from './src/components/SpaceCard';
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Open up App.tsx to start working on your app</Text>
      <Text style={styles.subtitle}>Happy coding!</Text>
      <SpaceCard 
        title="Saturn"
        description="The ringed planet"
       />
      <SpaceCard
        title="Jupiter"
        description="The largest planet"
       />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 50,
    backgroundColor: '#2d3767',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 18,
    color: '#A5B4FC',
    marginTop: 10,
  },
});
