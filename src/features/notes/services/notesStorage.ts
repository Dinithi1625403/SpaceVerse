// Validate account-scoped note metadata before loading or saving persistent entries.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCOUNT_PHOTO_LIMIT, ENTRY_LIMIT, NOTE_LIMIT, PHOTO_LIMIT, type NoteEntries, type PhotoAttachment } from '../notesTypes';
import { validPhotoPath } from './photoPaths';
import { migrateNotesStorage } from './notesMigration';

export interface NotesStorage {
  load(userId: number): Promise<NoteEntries>;
  save(userId: number, entries: NoteEntries): Promise<void>;
}
export function notesKey(userId: number) {
  if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('Invalid account ID.');
  return `@orbit/notes/${userId}`;
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function timestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}
export function validateNotes(value: unknown, userId: number): NoteEntries {
  notesKey(userId);
  const invalid = () => new Error('Saved notes data is damaged. The original data has been kept; repair it before retrying.');
  if (!record(value) || Object.keys(value).length > ENTRY_LIMIT) throw invalid();
  const entries: NoteEntries = {};
  let photoCount = 0;
  for (const [key, raw] of Object.entries(value)) {
    if (!record(raw)) throw invalid();
    const updatedAt = raw.updatedAt === undefined ? '1970-01-01T00:00:00.000Z' : raw.updatedAt;
    if (typeof raw.articleId !== 'number' || !Number.isSafeInteger(raw.articleId) || raw.articleId <= 0 || String(raw.articleId) !== key || typeof raw.title !== 'string' || typeof raw.note !== 'string' || raw.note.length > NOTE_LIMIT || (raw.note !== '' && !raw.note.trim()) || !timestamp(updatedAt) || !Array.isArray(raw.photos) || raw.photos.length > PHOTO_LIMIT) throw invalid();
    const photos: PhotoAttachment[] = [];
    const candidates: unknown[] = raw.photos;
    for (const photo of candidates) {
      if (!record(photo) || typeof photo.id !== 'string' || typeof photo.path !== 'string' || !timestamp(photo.createdAt) || !validPhotoPath(userId, raw.articleId, photo.id, photo.path) || photos.some((entry) => entry.id === photo.id)) throw invalid();
      photos.push({ id: photo.id, path: photo.path, createdAt: photo.createdAt });
    }
    photoCount += photos.length;
    if (photoCount > ACCOUNT_PHOTO_LIMIT) throw invalid();
    entries[raw.articleId] = { articleId: raw.articleId, title: raw.title, note: raw.note, photos, updatedAt };
  }
  return entries;
}
export const notesStorage: NotesStorage = {
  async load(userId) {
    try { return await migrateNotesStorage(userId, validateNotes); }
    catch (error) { throw new Error('Could not read your personal notes. ' + (error instanceof Error ? error.message : 'Please retry.')); }
  },
  async save(userId, entries) {
    const validated = validateNotes(entries, userId);
    try { await AsyncStorage.setItem(notesKey(userId), JSON.stringify(validated)); }
    catch { throw new Error('Could not save your notes on this device. Your previous saved content is unchanged. Please retry.'); }
  },
};
