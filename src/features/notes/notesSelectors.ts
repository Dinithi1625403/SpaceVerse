// Derive previews, statistics, and filtered lists from saved personal content.
import type { NoteEntry, NotesRootState, PhotoAttachment } from './notesTypes';
import { createSelector } from '@reduxjs/toolkit';
const emptyPhotos: PhotoAttachment[] = [];
export const selectNoteByArticleId = (state: Pick<NotesRootState, 'notes'>, articleId: number) => state.notes.entries[articleId];
export const selectPersonalNote = (state: Pick<NotesRootState, 'notes'>, articleId: number) => selectNoteByArticleId(state, articleId)?.note ?? '';
export const selectArticlePhotos = (state: Pick<NotesRootState, 'notes'>, articleId: number) => selectNoteByArticleId(state, articleId)?.photos ?? emptyPhotos;
export const selectHasPersonalContent = (state: Pick<NotesRootState, 'notes'>, articleId: number) => !!selectPersonalNote(state, articleId) || selectArticlePhotos(state, articleId).length > 0;
export const selectPhotoCount = (state: Pick<NotesRootState, 'notes'>, articleId: number) => selectArticlePhotos(state, articleId).length;

export const selectNoteEntries = createSelector([(state: Pick<NotesRootState, 'notes'>) => state.notes.entries], (entries) => Object.values(entries).filter((entry) => !!entry.note.trim() || entry.photos.length > 0));
export const selectNotesStats = createSelector([selectNoteEntries], (entries) => ({
  notes: entries.filter((entry) => !!entry.note.trim()).length,
  photos: entries.reduce((sum, entry) => sum + entry.photos.length, 0),
  articles: entries.length,
}));
export type NotesSort = 'Recently updated' | 'Oldest updated' | 'Article title';
export type NotesFilter = 'All' | 'With Photos' | 'Text Only' | 'Photos Only';
export function queryNotes(entries: NoteEntry[], search: string, sort: NotesSort, filter: NotesFilter): NoteEntry[] {
  const term = search.trim().toLocaleLowerCase();
  return entries.filter((entry) => (!term || `${entry.title} ${entry.note}`.toLocaleLowerCase().includes(term)) &&
    (filter === 'All' || (filter === 'With Photos' && entry.photos.length > 0) || (filter === 'Text Only' && !!entry.note.trim() && !entry.photos.length) || (filter === 'Photos Only' && !entry.note.trim() && entry.photos.length > 0)))
    .sort((a, b) => {
      const date = (value: string) => Date.parse(value) || 0;
      return (sort === 'Article title' ? a.title.localeCompare(b.title) : sort === 'Oldest updated' ? date(a.updatedAt) - date(b.updatedAt) : date(b.updatedAt) - date(a.updatedAt)) || a.articleId - b.articleId;
    });
}
