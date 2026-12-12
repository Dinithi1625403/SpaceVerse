import { journalStorage, type JournalStorage } from './journalStorage';
import { photoStorage, type PhotoStorage } from './photoStorage';
import { photoPicker, type PhotoPicker } from './photoPicker';

export function createJournalServices(storage: JournalStorage = journalStorage, photos: PhotoStorage = photoStorage, picker: PhotoPicker = photoPicker) {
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
export type JournalServices = ReturnType<typeof createJournalServices>;
