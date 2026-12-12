import { createListenerMiddleware } from '@reduxjs/toolkit';
import { restoreJournal, journalHydrationFailed } from '../journalSlice';
import type { JournalRootState } from '../types';
import type { JournalServices } from './journalServices';

export function createJournalPersistence(services: JournalServices) {
  const listener = createListenerMiddleware<JournalRootState>();
  listener.startListening({
    predicate: (_action, current, previous) => current.journal.hydration === 'loading' && current.journal.version !== previous.journal.version,
    effect: async (_action, api) => {
      const { userId, version } = api.getState().journal;
      if (userId === null) return;
      try {
        const result = await services.run(async () => {
          const entries = await services.storage.load(userId);
          let warning: string | null = null;
          try { await services.photos.cleanup(userId, entries); }
          catch { warning = 'Some unused photo copies could not be cleaned up. You can retry cleanup.'; }
          return { entries, warning };
        });
        api.dispatch(restoreJournal({ userId, version, ...result }));
      } catch (error) {
        api.dispatch(journalHydrationFailed({ userId, version, message: error instanceof Error ? error.message : 'Could not restore journal. Please retry.' }));
      }
    },
  });
  return listener;
}
