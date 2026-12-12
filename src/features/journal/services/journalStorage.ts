import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCOUNT_PHOTO_LIMIT, ENTRY_LIMIT, NOTE_LIMIT, PHOTO_LIMIT, type JournalEntries, type PhotoAttachment } from '../types';
import { validPhotoPath } from './photoPaths';

export interface JournalStorage {
  load(userId: number): Promise<JournalEntries>;
  save(userId: number, entries: JournalEntries): Promise<void>;
}
export function journalKey(userId: number) {
  if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('Invalid account ID.');
  return `@orbit/journal/${userId}`;
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function timestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}
export function validateJournal(value: unknown, userId: number): JournalEntries {
  journalKey(userId);
  const invalid = () => new Error('Saved journal data is damaged. The original data has been kept; repair it before retrying.');
  if (!record(value) || Object.keys(value).length > ENTRY_LIMIT) throw invalid();
  const entries: JournalEntries = {};
  let photoCount = 0;
  for (const [key, raw] of Object.entries(value)) {
    if (!record(raw) || typeof raw.articleId !== 'number' || !Number.isSafeInteger(raw.articleId) || raw.articleId <= 0 || String(raw.articleId) !== key || typeof raw.title !== 'string' || typeof raw.note !== 'string' || raw.note.length > NOTE_LIMIT || (raw.note !== '' && !raw.note.trim()) || !timestamp(raw.updatedAt) || !Array.isArray(raw.photos) || raw.photos.length > PHOTO_LIMIT) throw invalid();
    const photos: PhotoAttachment[] = [];
    const candidates: unknown[] = raw.photos;
    for (const photo of candidates) {
      if (!record(photo) || typeof photo.id !== 'string' || typeof photo.path !== 'string' || !timestamp(photo.createdAt) || !validPhotoPath(userId, raw.articleId, photo.id, photo.path) || photos.some((entry) => entry.id === photo.id)) throw invalid();
      photos.push({ id: photo.id, path: photo.path, createdAt: photo.createdAt });
    }
    photoCount += photos.length;
    if (photoCount > ACCOUNT_PHOTO_LIMIT) throw invalid();
    entries[raw.articleId] = { articleId: raw.articleId, title: raw.title, note: raw.note, photos, updatedAt: raw.updatedAt };
  }
  return entries;
}
export const journalStorage: JournalStorage = {
  async load(userId) {
    let raw: string | null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      raw = await Promise.race([
        AsyncStorage.getItem(journalKey(userId)),
        new Promise<never>((_resolve, reject) => { timer = setTimeout(() => reject(new Error('Journal read timed out')), 10000); }),
      ]);
    }
    catch { throw new Error('Could not read your personal journal. Please retry.'); }
    finally { clearTimeout(timer); }
    if (raw === null) return {};
    let value: unknown;
    try { value = JSON.parse(raw); }
    catch { throw new Error('Journal JSON is unreadable. Stored data has been kept; repair it before retrying.'); }
    return validateJournal(value, userId);
  },
  async save(userId, entries) {
    const validated = validateJournal(entries, userId);
    try { await AsyncStorage.setItem(journalKey(userId), JSON.stringify(validated)); }
    catch { throw new Error('Could not save your journal on this device. Your previous saved content is unchanged. Please retry.'); }
  },
};
