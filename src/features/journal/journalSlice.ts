import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { clearAuthenticatedUser, setAuthenticatedUser } from '../auth/authSlice';
import { changeJournal } from './services/journalActions';
import type { JournalEntries, JournalState } from './types';

const initialState: JournalState = {
  userId: null, version: 0, hydration: 'idle', entries: {}, busy: false,
  requestId: null, error: null, warning: null, canOpenSettings: false,
};
type Session = { userId: number; version: number };
const same = (state: JournalState, target: Session) => state.userId === target.userId && state.version === target.version;
const journalSlice = createSlice({
  name: 'journal', initialState,
  reducers: {
    requestJournalHydration(state) {
      if (state.userId === null || state.hydration === 'ready') return;
      state.version += 1;
      state.hydration = 'loading';
      state.error = null;
    },
    restoreJournal(state, { payload }: PayloadAction<Session & { entries: JournalEntries; warning: string | null }>) {
      if (!same(state, payload) || state.hydration !== 'loading') return;
      state.entries = payload.entries;
      state.hydration = 'ready';
      state.warning = payload.warning;
      state.error = null;
    },
    journalHydrationFailed(state, { payload }: PayloadAction<Session & { message: string }>) {
      if (!same(state, payload) || state.hydration !== 'loading') return;
      state.hydration = 'error';
      state.error = payload.message;
    },
    journalCleanupFinished(state, { payload }: PayloadAction<Session & { warning: string | null }>) {
      if (same(state, payload) && state.hydration === 'ready') state.warning = payload.warning;
    },
    clearActiveJournal(state) { return { ...initialState, version: state.version + 1 }; },
  },
  extraReducers: (builder) => {
    builder.addCase(setAuthenticatedUser, (state, { payload }) => {
      if (state.userId !== payload.id) return { ...initialState, userId: payload.id, version: state.version + 1, hydration: 'loading' };
    });
    builder.addCase(clearAuthenticatedUser, (state) => ({ ...initialState, version: state.version + 1 }));
    builder.addCase(changeJournal.pending, (state, action) => {
      if (!same(state, action.meta.arg)) return;
      state.busy = true;
      state.requestId = action.meta.requestId;
      state.error = null;
      state.canOpenSettings = false;
    });
    builder.addCase(changeJournal.fulfilled, (state, action) => {
      if (!same(state, action.payload) || state.requestId !== action.meta.requestId) return;
      if (action.payload.entries) state.entries = action.payload.entries;
      if (!action.payload.canceled) state.warning = action.payload.warning;
      state.busy = false;
      state.requestId = null;
    });
    builder.addCase(changeJournal.rejected, (state, action) => {
      if (!same(state, action.meta.arg) || state.requestId !== action.meta.requestId) return;
      state.busy = false;
      state.requestId = null;
      state.error = action.payload?.message || 'Unable to update journal. Please retry.';
      state.canOpenSettings = action.payload?.canOpenSettings ?? false;
    });
  },
});
export const { requestJournalHydration, restoreJournal, journalHydrationFailed, journalCleanupFinished, clearActiveJournal } = journalSlice.actions;
export default journalSlice.reducer;
