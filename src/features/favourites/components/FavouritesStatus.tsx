// Expose restoration and save failures with the appropriate retry action.
import { ActivityIndicator, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { useTheme } from '../../../theme';
import { requestFavouritesHydration, retryFavouritesSave } from '../favouritesSlice';

export default function FavouritesStatus() {
 const { colors, ui } = useTheme();
  const dispatch = useAppDispatch();
  const hydration = useAppSelector((state) => state.favourites.hydration);
  const readError = useAppSelector((state) => state.favourites.readError);
  const writeError = useAppSelector((state) => state.favourites.writeError);
  const saving = useAppSelector((state) => state.favourites.revision > state.favourites.savedRevision);
  if (hydration === 'ready' && !writeError && !saving) return null;
  return <View style={ui.panel} accessibilityLiveRegion="polite">
    {hydration === 'loading' || hydration === 'idle' ? <>
      <ActivityIndicator color={colors.secondary} accessibilityLabel="Restoring favourites" />
      <Text style={ui.body}>Restoring your saved discoveries…</Text>
    </> : hydration === 'error' ? <>
      <Text style={ui.heading}>Unable to restore favourites</Text>
      <Text style={ui.body}>{readError}</Text>
      <AppButton title="Retry favourites" onPress={() => dispatch(requestFavouritesHydration())} />
    </> : writeError ? <>
      <Text style={ui.heading}>Favourites not saved yet</Text>
      <Text style={ui.body}>{writeError}</Text>
      <AppButton title="Retry saving" onPress={() => dispatch(retryFavouritesSave())} />
    </> : <Text style={ui.body}>Saving your favourites…</Text>}
  </View>;
}
