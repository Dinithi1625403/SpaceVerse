// Migrate legacy notes only after validating and verifying the new stored copy.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NoteEntries } from '../notesTypes';

// The old feature name is isolated here for backward-compatible storage reads.
const legacyKey = (userId: number) => `@orbit/journal/${userId}`;
const queues = new Map<number, Promise<unknown>>();
async function read(key: string): Promise<string | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      AsyncStorage.getItem(key),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Could not read your personal notes. Please retry.')), 10000); }),
    ]);
  } finally { clearTimeout(timer); }
}
function parse(raw: string): unknown {
  try { return JSON.parse(raw); }
  catch { throw new Error('Notes JSON is unreadable. Stored data has been kept; repair it before retrying.'); }
}
export function migrateNotesStorage(userId: number, validate: (value: unknown, userId: number) => NoteEntries): Promise<NoteEntries> {
  if (!Number.isSafeInteger(userId) || userId <= 0) return Promise.reject(new Error('Invalid account ID.'));
  const job = async () => {
    const key = `@orbit/notes/${userId}`;
    const currentRaw = await read(key);
    const current = currentRaw === null ? {} : validate(parse(currentRaw), userId);
    const oldRaw = await read(legacyKey(userId));
    if (oldRaw === null) return current;
    const old = validate(parse(oldRaw), userId);
    const merged: NoteEntries = { ...old, ...current };
    for (const [id, entry] of Object.entries(old)) {
      if (current[Number(id)] && JSON.stringify(current[Number(id)]) !== JSON.stringify(entry)) {
        throw new Error('Conflicting saved Notes versions were found for this account. Both originals are preserved. Restore or repair the conflicting records before retrying; no newer content was overwritten.');
      }
    }
    const validated = validate(merged, userId);
    const serialized = JSON.stringify(validated);
    await AsyncStorage.setItem(key, serialized);
    const verified = await read(key);
    if (verified !== serialized) throw new Error('Notes migration could not verify its saved copy. Original content is preserved. Please retry.');
    validate(parse(verified), userId);
    // No photo paths or files change. Only remove metadata after verified durability.
    await AsyncStorage.removeItem(legacyKey(userId));
    return validated;
  };
  const previous = queues.get(userId) ?? Promise.resolve();
  const result = previous.catch(() => undefined).then(job);
  queues.set(userId, result);
  void result.finally(() => { if (queues.get(userId) === result) queues.delete(userId); }).catch(() => undefined);
  return result;
}
