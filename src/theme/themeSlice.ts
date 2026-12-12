// Track hydration and save revisions so delayed results cannot replace newer choices.
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from './colors';
export interface ThemeState {
  mode: ThemeMode;
  hydration: 'idle' | 'loading' | 'ready';
  bootstrapped: boolean;
  loadVersion: number;
  readError: string | null;
  writeError: string | null;
  revision: number;
  savedRevision: number;
}
const initialState: ThemeState = { mode: 'dark', hydration: 'idle', bootstrapped: false, loadVersion: 0, readError: null, writeError: null, revision: 0, savedRevision: 0 };
function selectMode(state: ThemeState, mode: ThemeMode) {
  if (state.hydration !== 'ready' || (state.mode === mode && !state.readError)) return;
  state.mode = mode;
  state.revision += 1;
  state.readError = null;
  state.writeError = null;
}
const themeSlice = createSlice({
  name: 'theme', initialState,
  reducers: {
    toggleTheme(state) { selectMode(state, state.mode === 'dark' ? 'light' : 'dark'); },
    setTheme(state, { payload }: PayloadAction<ThemeMode>) { selectMode(state, payload); },
    requestThemeHydration(state) {
      if (state.hydration === 'loading') return;
      state.hydration = 'loading'; state.loadVersion += 1; state.readError = null;
    },
    restoreTheme(state, { payload }: PayloadAction<{ version: number; mode: ThemeMode }>) {
      if (state.loadVersion !== payload.version || state.hydration !== 'loading') return;
      state.mode = payload.mode; state.hydration = 'ready'; state.bootstrapped = true;
    },
    themeHydrationFailed(state, { payload }: PayloadAction<{ version: number; message: string }>) {
      if (state.loadVersion !== payload.version || state.hydration !== 'loading') return;
      state.hydration = 'ready'; state.bootstrapped = true; state.readError = payload.message;
    },
    retryThemeSave(state) { state.writeError = null; },
    themeSaved(state, { payload }: PayloadAction<number>) {
      state.savedRevision = Math.max(state.savedRevision, payload);
      if (payload === state.revision) state.writeError = null;
    },
    themeSaveFailed(state, { payload }: PayloadAction<{ revision: number; message: string }>) {
      if (payload.revision === state.revision) state.writeError = payload.message;
    },
  },
});
export const { toggleTheme, setTheme, requestThemeHydration, restoreTheme, themeHydrationFailed, retryThemeSave, themeSaved, themeSaveFailed } = themeSlice.actions;
export default themeSlice.reducer;
export const selectThemeMode = (state: { theme: ThemeState }) => state.theme.mode;
export const selectIsDark = (state: { theme: ThemeState }) => state.theme.mode === 'dark';
