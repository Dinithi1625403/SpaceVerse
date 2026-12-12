import { createAsyncThunk } from '@reduxjs/toolkit';
import { ACCOUNT_PHOTO_LIMIT, ENTRY_LIMIT, PHOTO_LIMIT, PhotoPermissionError, matchesJournalSession, validNote, type JournalChange, type JournalEntries, type JournalRootState, type JournalTarget } from '../types';
import type { JournalServices } from './journalServices';

type Commit = JournalTarget & { entries?: JournalEntries; canceled: boolean; warning: string | null };
type Failure = { message: string; canOpenSettings: boolean };
export const changeJournal = createAsyncThunk<Commit, JournalChange, {
  state: JournalRootState; extra: { journal: JournalServices }; rejectValue: Failure;
}>(
  'journal/change',
  async (change, api) => {
    const services = api.extra.journal;
    const canceled = (): Commit => ({ ...change, canceled: true, warning: null });
    const stillCurrent = () => matchesJournalSession(api.getState(), change) && (change.kind === 'deleteEntry' || change.kind === 'cleanup' || api.getState().favourites.articles.some((article) => article.id === change.articleId));
    try {
      return await services.run(async () => {
        if (!stillCurrent()) return canceled();
        const state = api.getState();
        const entries = state.journal.entries;
        if (change.kind === 'cleanup') {
          await services.photos.cleanup(change.userId, entries);
          return { ...change, canceled: false, warning: null };
        }
        const existing = entries[change.articleId];
        if (!existing && Object.keys(entries).length >= ENTRY_LIMIT) throw new Error('Your journal holds 100 articles. Delete an unused journal entry before adding another.');
        const now = new Date().toISOString();
        const entry = existing ? { ...existing, photos: [...existing.photos] } : {
          articleId: change.articleId,
          title: state.favourites.articles.find((article) => article.id === change.articleId)?.title || `Article ${change.articleId}`,
          note: '', photos: [], updatedAt: now,
        };
        let copied: Awaited<ReturnType<JournalServices['photos']['copy']>> | undefined;
        if (change.kind === 'saveNote') entry.note = validNote(change.note);
        if (change.kind === 'deleteNote') entry.note = '';
        if (change.kind === 'removePhoto') entry.photos = entry.photos.filter((photo) => photo.id !== change.photoId);
        if (change.kind === 'addPhoto') {
          const total = Object.values(entries).reduce((sum, item) => sum + item.photos.length, 0);
          if (entry.photos.length >= PHOTO_LIMIT || total >= ACCOUNT_PHOTO_LIMIT) throw new Error('Photo limit reached: four per article and 40 per account. Remove a photograph before adding another.');
          await services.photos.cleanup(change.userId, entries);
          if (!stillCurrent()) return canceled();
          const selected = await services.picker.pick(change.source);
          if (!selected || !stillCurrent()) return canceled();
          copied = await services.photos.copy(change.userId, change.articleId, selected);
          if (!stillCurrent()) {
            await services.photos.remove(change.userId, change.articleId, copied);
            return canceled();
          }
          entry.photos.push(copied);
        }
        entry.updatedAt = now;
        const next: JournalEntries = { ...entries };
        if (change.kind === 'deleteEntry' || (!entry.note && entry.photos.length === 0)) delete next[change.articleId];
        else next[change.articleId] = entry;
        try { await services.storage.save(change.userId, next); }
        catch (error) {
          if (copied) {
            try { await services.photos.remove(change.userId, change.articleId, copied); }
            catch { throw new Error('Journal save failed and an unused photo copy could not be removed. Retry cleanup, then attach again.'); }
          }
          throw error;
        }
        // Metadata is durable before any removed image is deleted. A crash or
        // deletion failure leaves only unused files, never destroys a saved photo.
        let warning: string | null = null;
        try { await services.photos.cleanup(change.userId, next); }
        catch { warning = 'Your journal is saved, but unused photo copies could not be cleaned up. Retry cleanup to free space.'; }
        return { ...change, entries: next, canceled: false, warning };
      });
    } catch (error) {
      return api.rejectWithValue({
        message: error instanceof Error ? error.message : 'Could not update your journal. Please try again.',
        canOpenSettings: error instanceof PhotoPermissionError && error.canOpenSettings,
      });
    }
  },
  {
    condition: (change, api) => {
      const state = api.getState();
      return !state.journal.busy && matchesJournalSession(state, change) && state.favourites.hydration === 'ready' && (change.kind === 'cleanup' || change.kind === 'deleteEntry' || state.favourites.articles.some((article) => article.id === change.articleId));
    },
  },
);
