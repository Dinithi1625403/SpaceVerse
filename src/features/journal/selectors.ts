import type { JournalRootState, PhotoAttachment } from './types';
const emptyPhotos: PhotoAttachment[] = [];
export const selectJournalEntry = (state: Pick<JournalRootState, 'journal'>, articleId: number) => state.journal.entries[articleId];
export const selectPersonalNote = (state: Pick<JournalRootState, 'journal'>, articleId: number) => selectJournalEntry(state, articleId)?.note ?? '';
export const selectArticlePhotos = (state: Pick<JournalRootState, 'journal'>, articleId: number) => selectJournalEntry(state, articleId)?.photos ?? emptyPhotos;
export const selectHasPersonalContent = (state: Pick<JournalRootState, 'journal'>, articleId: number) => !!selectPersonalNote(state, articleId) || selectArticlePhotos(state, articleId).length > 0;
export const selectPhotoCount = (state: Pick<JournalRootState, 'journal'>, articleId: number) => selectArticlePhotos(state, articleId).length;
