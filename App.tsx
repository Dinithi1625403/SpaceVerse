// Provide shared Redux state, safe areas, and theme restoration before navigation.
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import ThemePersistence from './src/components/ThemePersistence';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemePersistence><RootNavigator /></ThemePersistence>
      </SafeAreaProvider>
    </Provider>
  );
}
