// Restore metadata for the current session before reporting photo cleanup results.
import { createListenerMiddleware } from '@reduxjs/toolkit';
import { restoreNotes, notesHydrationFailed, notesCleanupFinished } from '../notesSlice';
import type { NotesRootState } from '../notesTypes';
import type { NotesServices } from './notesServices';

export function createNotesPersistence(services: NotesServices) {
  const listener = createListenerMiddleware<NotesRootState>();
  listener.startListening({
    predicate: (_action, current, previous) => current.notes.hydration === 'loading' && current.notes.version !== previous.notes.version,
    effect: async (_action, api) => {
      const { userId, version } = api.getState().notes;
      if (userId === null) return;
      try {
        await services.run(async () => {
          const entries = await services.storage.load(userId);
          // Metadata is enough to show the editor. File cleanup must not hide it.
          api.dispatch(restoreNotes({ userId, version, entries, warning: null }));
          let warning: string | null = null;
          try { await services.photos.cleanup(userId, entries); }
          catch { warning = 'Some unused photo copies could not be cleaned up. You can retry cleanup.'; }
          api.dispatch(notesCleanupFinished({ userId, version, warning }));
        });
      } catch (error) {
        api.dispatch(notesHydrationFailed({ userId, version, message: error instanceof Error ? error.message : 'Could not restore notes. Please retry.' }));
      }
    },
  });
  return listener;
}
