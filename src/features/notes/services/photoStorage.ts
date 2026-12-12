// Manage persistent photo copies within validated account and article directories.
import { Directory, File, Paths } from 'expo-file-system';
import { nanoid } from '@reduxjs/toolkit';
import { PHOTO_BYTE_LIMIT, type NoteEntries, type PhotoAttachment } from '../notesTypes';
import { validPhotoPath } from './photoPaths';
import type { SelectedPhoto } from './photoPicker';

export interface PhotoStorage {
  copy(userId: number, articleId: number, source: SelectedPhoto): Promise<PhotoAttachment>;
  remove(userId: number, articleId: number, photo: PhotoAttachment): Promise<void>;
  cleanup(userId: number, entries: NoteEntries): Promise<void>;
}
function ownedFile(userId: number, articleId: number, photo: PhotoAttachment) {
  // Validate ownership before resolving a stored path inside the photo directory.
  if (!validPhotoPath(userId, articleId, photo.id, photo.path)) throw new Error('Invalid photograph path.');
  return new File(Paths.document, 'orbit-photos', ...photo.path.split('/'));
}
export function resolvePhotoUri(userId: number, articleId: number, photo: PhotoAttachment): string | undefined {
  // Missing files and invalid paths have no displayable URI.
  try { const file = ownedFile(userId, articleId, photo); return file.exists ? file.uri : undefined; }
  catch { return undefined; }
}
export const photoStorage: PhotoStorage = {
  async copy(userId, articleId, source) {
    // Store a relative path so attachments do not depend on the document directory's URI.
    const id = nanoid();
    const photo: PhotoAttachment = { id, path: `user-${userId}/article-${articleId}/${id}.${source.extension}`, createdAt: new Date().toISOString() };
    const destination = ownedFile(userId, articleId, photo);
    const directory = new Directory(Paths.document, 'orbit-photos', `user-${userId}`, `article-${articleId}`);
    directory.create({ intermediates: true, idempotent: true });
    try {
      await new File(source.uri).copy(destination);
      // Check the stored copy before accepting it as an attachment.
      if (!destination.exists || destination.size <= 0) throw new Error('The photograph copy is missing or empty.');
      if (destination.size > PHOTO_BYTE_LIMIT) throw new Error('Choose an image smaller than 8 MB.');
      return photo;
    } catch (error) {
      // The source is never modified. Failed partial copies are app-owned only.
      let cleanupMessage = '';
      try { if (destination.exists) await destination.delete(); }
      catch { cleanupMessage = ' An unused photo copy could not be removed; retry photo cleanup.'; }
      throw new Error((error instanceof Error ? `Could not store photograph: ${error.message}` : 'Could not store photograph.') + cleanupMessage);
    }
  },
  async remove(userId, articleId, photo) {
    const file = ownedFile(userId, articleId, photo);
    if (file.exists) await file.delete();
  },
  async cleanup(userId, entries) {
    if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('Invalid account ID.');
    const root = new Directory(Paths.document, 'orbit-photos', `user-${userId}`);
    if (!root.exists) return;
    // Preserve photos still referenced by notes; other recognized copies can be removed.
    const referenced = new Set(Object.values(entries).flatMap((entry) => entry.photos.map((photo) => photo.path)));
    // Only exact app-generated filenames in this account's article directories.
    for (const directory of root.list()) {
      if (!(directory instanceof Directory) || !/^article-[1-9]\d*$/.test(directory.name)) continue;
      const articleId = Number(directory.name.slice(8));
      for (const file of directory.list()) {
        if (!(file instanceof File)) continue;
        const match = /^([A-Za-z0-9_-]{10,64})\.(jpg|png|webp)$/.exec(file.name);
        if (!match) continue;
        const photo = { id: match[1], path: `user-${userId}/${directory.name}/${file.name}`, createdAt: '' };
        if (!referenced.has(photo.path)) await photoStorage.remove(userId, articleId, photo);
      }
    }
  },
};
