import { act } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { NavigationContainer, createNavigationContainerRef, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Alert } from 'react-native';
import MainTabs from '../../navigation/MainTabs';
import type { MainTabParamList } from '../../navigation/types';
import authReducer, { setAuthenticatedUser } from '../auth/authSlice';
import favouritesReducer from '../favourites/favouritesSlice';
import { createFavouritesPersistence } from '../favourites/services/favouritesPersistence';
import journalReducer from './journalSlice';
import { createJournalServices } from './services/journalServices';
import { createJournalPersistence } from './services/journalPersistence';
import { journalStorage } from './services/journalStorage';
import themeReducer, { requestThemeHydration, restoreTheme } from '../../theme/themeSlice';
import { spaceApi } from '../discovery/services/spaceAPI';
import { getTheme } from '../../theme';
import type { ThemeMode } from '../../theme';

const mockDisk = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: {
  getItem: jest.fn(async (key: string) => mockDisk.get(key) ?? null),
  setItem: jest.fn(async (key: string, value: string) => { mockDisk.set(key, value); }),
} }));
jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));
jest.mock('expo-image-picker', () => ({}));
jest.mock('./services/photoStorage', () => ({ photoStorage: {}, resolvePhotoUri: () => 'file:///documents/photo.jpg' }));
const article = { id: 42, title: 'Saved space discovery', summary: 'Long article summary. '.repeat(100) };
const originalFetch = globalThis.fetch;
const stores: ReturnType<typeof makeStore>[] = [];
function makeStore(mode: ThemeMode = 'dark', cleanup?: () => Promise<void>) {
  const picker = { pick: jest.fn().mockResolvedValue({ uri: 'file:///cache/a.jpg', extension: 'jpg' }) };
  const photos = {
    copy: jest.fn().mockResolvedValue({ id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: '2026-12-12T10:00:00Z' }),
    remove: jest.fn().mockResolvedValue(undefined), cleanup: jest.fn().mockResolvedValue(undefined),
  };
  if (cleanup) photos.cleanup.mockImplementation(cleanup);
  const journal = createJournalServices(journalStorage, photos, picker);
  const journalListener = createJournalPersistence(journal);
  const favouritesListener = createFavouritesPersistence();
  const store = configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer, journal: journalReducer, theme: themeReducer, [spaceApi.reducerPath]: spaceApi.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: { journal } } })
      .prepend(favouritesListener.middleware, journalListener.middleware).concat(spaceApi.middleware),
  });
  store.dispatch(requestThemeHydration());
  store.dispatch(restoreTheme({ version: store.getState().theme.loadVersion, mode }));
  store.dispatch(setAuthenticatedUser({ id: 1, username: 'emilys', firstName: 'Emily' }));
  return { store, picker, photos };
}
async function openFavourites(mode: ThemeMode = 'dark', cleanup?: () => Promise<void>) {
  const app = makeStore(mode, cleanup); stores.push(app);
  const navigation = createNavigationContainerRef<MainTabParamList>();
  const result = await render(<Provider store={app.store}><SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 24, right: 0, bottom: 24, left: 0 } }}>
    <NavigationContainer ref={navigation} theme={mode === 'dark' ? DarkTheme : DefaultTheme} initialState={{ index: 1, routes: [{ name: 'HomeTab' }, { name: 'Favourites' }] }}>
      <MainTabs />
    </NavigationContainer>
  </SafeAreaProvider></Provider>);
  return { ...app, navigation, result };
}
beforeEach(() => {
  mockDisk.clear();
  mockDisk.set('@orbit/favourites/1', JSON.stringify([article]));
  globalThis.fetch = jest.fn(async () => new Response('{}', { status: 503 }));
});
afterEach(() => { globalThis.fetch = originalFetch; for (const app of stores.splice(0)) app.store.dispatch(spaceApi.util.resetApiState()); jest.restoreAllMocks(); });

test.each(['dark', 'light'] as const)('%s: saved-card action navigates to the real Details editor despite failed API', async (mode) => {
  const app = await openFavourites(mode);
  const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Add Note & Photos' }));
  expect(app.navigation.getCurrentRoute()).toMatchObject({ name: 'Details', params: { id: 42, section: 'journal' } });
  const input = await screen.findByLabelText('Personal note');
  expect(input).toBeVisible();
  expect(input).toHaveProp('multiline', true);
  expect(input).toHaveStyle({ color: getTheme(mode).colors.text, backgroundColor: getTheme(mode).colors.input });
  expect(screen.getByText('0/1000 characters')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Save Note' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Camera' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Gallery' })).toBeVisible();
  expect(await screen.findByText('Live article could not be loaded')).toBeVisible();
});

test('mounted editor creates, edits and deletes notes and attaches/removes photos; fresh store restores content', async () => {
  const app = await openFavourites(); const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Add Note & Photos' }));
  await user.type(await screen.findByLabelText('Personal note'), 'A personal discovery');
  await user.press(screen.getByRole('button', { name: 'Save Note' }));
  expect(await screen.findByText('Note saved on this device.')).toBeVisible();
  await user.press(screen.getByRole('button', { name: 'Edit Note' }));
  await user.clear(screen.getByLabelText('Personal note'));
  await user.type(screen.getByLabelText('Personal note'), 'Updated thought');
  await user.press(screen.getByRole('button', { name: 'Save Note' }));
  await screen.findByRole('button', { name: 'Edit Note' });
  await user.press(screen.getByRole('button', { name: 'Camera' }));
  await waitFor(() => expect(app.picker.pick).toHaveBeenCalledWith('camera'));
  expect(await screen.findByRole('button', { name: 'Remove photo' })).toBeVisible();
  expect(screen.getByLabelText('Personal photograph')).toBeVisible();
  await user.press(screen.getByRole('button', { name: 'Preview personal photograph' }));
  expect(await screen.findByLabelText('Full-size personal photograph')).toBeVisible();
  await user.press(screen.getByRole('button', { name: 'Close photograph' }));
  await user.press(screen.getByRole('button', { name: 'Back to discoveries' }));
  expect(await screen.findByRole('button', { name: 'Edit Note & Photos' })).toBeVisible();
  await app.result.unmount();
  const restarted = await openFavourites();
  await user.press(await screen.findByRole('button', { name: 'Edit Note & Photos' }));
  expect(await screen.findByDisplayValue('Updated thought')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Remove photo' })).toBeVisible();
  const confirmation = jest.spyOn(Alert, 'alert');
  await user.press(screen.getByRole('button', { name: 'Delete Note' }));
  const deletion = confirmation.mock.calls.at(-1)?.[2]?.find((button) => button.text === 'Delete Note');
  await renderConfirmation(deletion?.onPress);
  expect(await screen.findByText('Note deleted from this device.')).toBeVisible();
  await user.press(screen.getByRole('button', { name: 'Remove photo' }));
  const removal = confirmation.mock.calls.at(-1)?.[2]?.find((button) => button.text === 'Remove');
  await renderConfirmation(removal?.onPress);
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Remove photo' })).not.toBeOnTheScreen());
  expect(restarted.store.getState().journal.entries[42]).toBeUndefined();
  await user.press(screen.getByRole('button', { name: 'Gallery' }));
  expect(await screen.findByRole('button', { name: 'Remove photo' })).toBeVisible();
  expect(restarted.picker.pick).toHaveBeenCalledWith('gallery');
});
async function renderConfirmation(onPress: NonNullable<Parameters<typeof Alert.alert>[2]>[number]['onPress']) {
  if (typeof onPress !== 'function') throw new Error('Confirmation action missing');
  // Native Alert is outside the renderer; invoke only the confirmed native callback.
  await act(async () => { onPress(); });
}

test('blocked metadata restoration shows a visible failure and retry opens the editor after recovery', async () => {
  mockDisk.set('@orbit/journal/1', '{broken');
  await openFavourites(); const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Add Note & Photos' }));
  expect(await screen.findByText('Unable to restore your journal')).toBeVisible();
  expect(screen.getByText('Personal Notes & Photos')).toBeVisible();
  expect(screen.queryByLabelText('Personal note')).not.toBeOnTheScreen();
  mockDisk.set('@orbit/journal/1', '{}');
  await user.press(screen.getByRole('button', { name: 'Retry journal' }));
  expect(await screen.findByLabelText('Personal note')).toBeVisible();
});

test('slow photo cleanup no longer prevents the hydrated note editor from rendering', async () => {
  let release!: () => void;
  const cleanup = new Promise<void>((resolve) => { release = resolve; });
  await openFavourites('dark', () => cleanup); const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Add Note & Photos' }));
  expect(await screen.findByLabelText('Personal note')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Camera' })).toBeVisible();
  await act(async () => { release(); });
});

test('an unsaved article offers a save action next to the journal and saving enables the editor', async () => {
  const app = await openFavourites(); const user = userEvent.setup();
  globalThis.fetch = jest.fn(async () => new Response(JSON.stringify({ id: 99, title: 'Unsaved discovery' }), { status: 200 }));
  await act(async () => { app.navigation.navigate('Favourites', { screen: 'Details', params: { id: 99, section: 'journal' } }); });
  expect(await screen.findByText('Save article to add notes and photos')).toBeVisible();
  const saveButtons = await screen.findAllByRole('button', { name: 'Save Unsaved discovery to favourites' });
  await user.press(saveButtons[0]);
  expect(await screen.findByLabelText('Personal note')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Gallery' })).toBeVisible();
});

test('opening a saved article normally also renders the personal editor without the journal route flag', async () => {
  const app = await openFavourites(); const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Explore Saved space discovery' }));
  expect(app.navigation.getCurrentRoute()).toMatchObject({ name: 'Details', params: { id: 42 } });
  expect(await screen.findByLabelText('Personal note')).toBeVisible();
  expect(screen.getByText('Personal Notes')).toBeVisible();
  expect(screen.getByText('My Photos')).toBeVisible();
});
