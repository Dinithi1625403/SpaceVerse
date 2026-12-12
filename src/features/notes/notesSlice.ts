// Apply asynchronous note results only to their originating account session.
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { clearAuthenticatedUser, setAuthenticatedUser } from '../auth/authSlice';
import { changeNotes } from './services/notesActions';
import type { NoteEntries, NotesState } from './notesTypes';

const initialState: NotesState = {
  userId: null, version: 0, hydration: 'idle', entries: {}, busy: false,
  requestId: null, error: null, warning: null, canOpenSettings: false,
};
type Session = { userId: number; version: number };
const same = (state: NotesState, target: Session) => state.userId === target.userId && state.version === target.version;
const notesSlice = createSlice({
  name: 'notes', initialState,
  reducers: {
    requestNotesHydration(state) {
      if (state.userId === null || state.hydration === 'ready') return;
      state.version += 1;
      state.hydration = 'loading';
      state.error = null;
    },
    restoreNotes(state, { payload }: PayloadAction<Session & { entries: NoteEntries; warning: string | null }>) {
      if (!same(state, payload) || state.hydration !== 'loading') return;
      state.entries = payload.entries;
      state.hydration = 'ready';
      state.warning = payload.warning;
      state.error = null;
    },
    notesHydrationFailed(state, { payload }: PayloadAction<Session & { message: string }>) {
      if (!same(state, payload) || state.hydration !== 'loading') return;
      state.hydration = 'error';
      state.error = payload.message;
    },
    notesCleanupFinished(state, { payload }: PayloadAction<Session & { warning: string | null }>) {
      if (same(state, payload) && state.hydration === 'ready') state.warning = payload.warning;
    },
    clearActiveNotes(state) { return { ...initialState, version: state.version + 1 }; },
  },
  extraReducers: (builder) => {
    builder.addCase(setAuthenticatedUser, (state, { payload }) => {
      if (state.userId !== payload.id) return { ...initialState, userId: payload.id, version: state.version + 1, hydration: 'loading' };
    });
    builder.addCase(clearAuthenticatedUser, (state) => ({ ...initialState, version: state.version + 1 }));
    builder.addCase(changeNotes.pending, (state, action) => {
      if (!same(state, action.meta.arg)) return;
      state.busy = true;
      state.requestId = action.meta.requestId;
      state.error = null;
      state.canOpenSettings = false;
    });
    builder.addCase(changeNotes.fulfilled, (state, action) => {
      if (!same(state, action.payload) || state.requestId !== action.meta.requestId) return;
      if (action.payload.entries) state.entries = action.payload.entries;
      if (!action.payload.canceled) state.warning = action.payload.warning;
      state.busy = false;
      state.requestId = null;
    });
    builder.addCase(changeNotes.rejected, (state, action) => {
      if (!same(state, action.meta.arg) || state.requestId !== action.meta.requestId) return;
      state.busy = false;
      state.requestId = null;
      state.error = action.payload?.message || 'Unable to update notes. Please retry.';
      state.canOpenSettings = action.payload?.canOpenSettings ?? false;
    });
  },
});
export const { requestNotesHydration, restoreNotes, notesHydrationFailed, notesCleanupFinished, clearActiveNotes } = notesSlice.actions;
export default notesSlice.reducer;
