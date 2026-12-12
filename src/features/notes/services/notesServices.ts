// Serialize note operations through injectable storage, photo, and picker services.
import { notesStorage, type NotesStorage } from './notesStorage';
import { photoStorage, type PhotoStorage } from './photoStorage';
import { photoPicker, type PhotoPicker } from './photoPicker';

export function createNotesServices(storage: NotesStorage = notesStorage, photos: PhotoStorage = photoStorage, picker: PhotoPicker = photoPicker) {
  let queue: Promise<unknown> = Promise.resolve();
  return {
    storage, photos, picker,
    run<T>(job: () => Promise<T>): Promise<T> {
      const result = queue.then(job);
      queue = result.catch(() => undefined);
      return result;
    },
  };
}
export type NotesServices = ReturnType<typeof createNotesServices>;
