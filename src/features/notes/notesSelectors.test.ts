// Check note search, sorting, content filters, and account-scoped statistics.
import { queryNotes, selectNotesStats } from './notesSelectors';
import notesReducer, { restoreNotes } from './notesSlice';
import { setAuthenticatedUser } from '../auth/authSlice';
import type { NoteEntry } from './notesTypes';
const photo = { id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: '2026-12-12T10:00:00Z' };
const entries: NoteEntry[] = [
  { articleId: 42, title: 'Zebra', note: 'A telescope', photos: [], updatedAt: '2026-12-12T10:00:00Z' },
  { articleId: 7, title: 'Alpha', note: '', photos: [photo], updatedAt: '2026-12-10T10:00:00Z' },
  { articleId: 9, title: 'Mission', note: 'Launch', photos: [photo], updatedAt: '1970-01-01T00:00:00.000Z' },
];
test('searches note text and associated article titles without mutating the source', () => {
  expect(queryNotes(entries, 'TELESCOPE', 'Recently updated', 'All').map((entry) => entry.articleId)).toEqual([42]);
  expect(queryNotes(entries, 'alpha', 'Recently updated', 'All').map((entry) => entry.articleId)).toEqual([7]);
  expect(entries.map((entry) => entry.articleId)).toEqual([42, 7, 9]);
});
test('sorts actual dates/title and includes unknown-date records safely', () => {
  expect(queryNotes(entries, '', 'Recently updated', 'All').map((entry) => entry.articleId)).toEqual([42, 7, 9]);
  expect(queryNotes(entries, '', 'Oldest updated', 'All').map((entry) => entry.articleId)).toEqual([9, 7, 42]);
  expect(queryNotes(entries, '', 'Article title', 'All').map((entry) => entry.articleId)).toEqual([7, 9, 42]);
});
test('filters include photo-only entries and distinguish text-only records', () => {
  expect(queryNotes(entries, '', 'Recently updated', 'With Photos').map((entry) => entry.articleId)).toEqual([7, 9]);
  expect(queryNotes(entries, '', 'Recently updated', 'Photos Only').map((entry) => entry.articleId)).toEqual([7]);
  expect(queryNotes(entries, '', 'Recently updated', 'Text Only').map((entry) => entry.articleId)).toEqual([42]);
});
test('profile and Notes statistics derive from saved content and clear on account switching', () => {
  let state = notesReducer(undefined, setAuthenticatedUser({ id: 1, username: 'one', firstName: 'One' }));
  state = notesReducer(state, restoreNotes({ userId: 1, version: state.version, entries: Object.fromEntries(entries.map((entry) => [entry.articleId, entry])), warning: null }));
  expect(selectNotesStats({ notes: state })).toEqual({ notes: 2, photos: 2, articles: 3 });
  state = notesReducer(state, setAuthenticatedUser({ id: 2, username: 'two', firstName: 'Two' }));
  expect(selectNotesStats({ notes: state })).toEqual({ notes: 0, photos: 0, articles: 0 });
});
