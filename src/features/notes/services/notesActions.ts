// Commit notes durably while rejecting operations from stale account sessions.
import { createAsyncThunk } from '@reduxjs/toolkit';
import { ACCOUNT_PHOTO_LIMIT, ENTRY_LIMIT, PHOTO_LIMIT, PhotoPermissionError, matchesNotesSession, validNote, type NotesChange, type NoteEntries, type NotesRootState, type NoteTarget } from '../notesTypes';
import type { NotesServices } from './notesServices';

type Commit = NoteTarget & { entries?: NoteEntries; canceled: boolean; warning: string | null };
type Failure = { message: string; canOpenSettings: boolean };
export const changeNotes = createAsyncThunk<Commit, NotesChange, {
  state: NotesRootState; extra: { notes: NotesServices }; rejectValue: Failure;
}>(
  'notes/change',
  async (change, api) => {
    const services = api.extra.notes;
    const canceled = (): Commit => ({ ...change, canceled: true, warning: null });
    const stillCurrent = () => matchesNotesSession(api.getState(), change) && (change.kind === 'deleteEntry' || change.kind === 'cleanup' || !!api.getState().notes.entries[change.articleId] || api.getState().favourites.articles.some((article) => article.id === change.articleId));
    try {
      return await services.run(async () => {
        if (!stillCurrent()) return canceled();
        const state = api.getState();
        const entries = state.notes.entries;
        if (change.kind === 'cleanup') {
          await services.photos.cleanup(change.userId, entries);
          return { ...change, canceled: false, warning: null };
        }
        const existing = entries[change.articleId];
        if (!existing && Object.keys(entries).length >= ENTRY_LIMIT) throw new Error('Your Notes collection holds 100 articles. Delete an unused entry before adding another.');
        const now = new Date().toISOString();
        const entry = existing ? { ...existing, photos: [...existing.photos] } : {
          articleId: change.articleId,
          title: state.favourites.articles.find((article) => article.id === change.articleId)?.title || `Article ${change.articleId}`,
          note: '', photos: [], updatedAt: now,
        };
        let copied: Awaited<ReturnType<NotesServices['photos']['copy']>> | undefined;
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
        const next: NoteEntries = { ...entries };
        if (change.kind === 'deleteEntry' || (!entry.note && entry.photos.length === 0)) delete next[change.articleId];
        else next[change.articleId] = entry;
        try { await services.storage.save(change.userId, next); }
        catch (error) {
          if (copied) {
            try { await services.photos.remove(change.userId, change.articleId, copied); }
            catch { throw new Error('Notes save failed and an unused photo copy could not be removed. Retry cleanup, then attach again.'); }
          }
          throw error;
        }
        // Metadata is durable before any removed image is deleted. A crash or
        // deletion failure leaves only unused files, never destroys a saved photo.
        let warning: string | null = null;
        try { await services.photos.cleanup(change.userId, next); }
        catch { warning = 'Your notes are saved, but unused photo copies could not be cleaned up. Retry cleanup to free space.'; }
        return { ...change, entries: next, canceled: false, warning };
      });
    } catch (error) {
      return api.rejectWithValue({
        message: error instanceof Error ? error.message : 'Could not update your notes. Please try again.',
        canOpenSettings: error instanceof PhotoPermissionError && error.canOpenSettings,
      });
    }
  },
  {
    condition: (change, api) => {
      const state = api.getState();
      return !state.notes.busy && matchesNotesSession(state, change) && state.favourites.hydration === 'ready' && (change.kind === 'cleanup' || change.kind === 'deleteEntry' || !!state.notes.entries[change.articleId] || state.favourites.articles.some((article) => article.id === change.articleId));
    },
  },
);
