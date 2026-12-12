// Persist validated article metadata under a separate key for each account.
import AsyncStorage from '@react-native-async-storage/async-storage';
interface SpaceArticle {
  id: number;
  title?: string | null;
  summary?: string | null;
  image_url?: string | null;
  url?: string | null;
  news_site?: string | null;
  published_at?: string | null;
}

export interface FavouritesStorage {
  load: (userId: number) => Promise<SpaceArticle[]>;
  save: (userId: number, articles: SpaceArticle[]) => Promise<void>;
}
export function favouritesStorageKey(userId: number): string {
  if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error('Invalid account ID.');
  return `@orbit/favourites/${userId}`;
}
const fields = ['title', 'summary', 'image_url', 'url', 'news_site', 'published_at'] as const;
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateArticles(value: unknown): SpaceArticle[] {
  if (!Array.isArray(value)) throw new Error('Saved favourites are damaged. Restore them from a backup or repair this account’s stored data, then retry.');
  const articles: SpaceArticle[] = [];
  const entries: unknown[] = value;
  for (const entry of entries) {
    if (!isRecord(entry) || typeof entry.id !== 'number' || !Number.isSafeInteger(entry.id) || entry.id <= 0) {
      throw new Error('Saved favourites contain an invalid article. Repair this account’s stored data, then retry.');
    }
    const article: SpaceArticle = { id: entry.id };
    for (const field of fields) {
      if (!(field in entry)) continue;
      const content: unknown = entry[field];
      if (content !== null && typeof content !== 'string') throw new Error('Saved favourites contain invalid article metadata. Repair this account’s stored data, then retry.');
      article[field] = content;
    }
    if (!articles.some((saved) => saved.id === article.id)) articles.push(article);
  }
  return articles;
}

export const favouritesStorage: FavouritesStorage = {
  async load(userId) {
    let raw: string | null;
    try { raw = await AsyncStorage.getItem(favouritesStorageKey(userId)); }
    catch { throw new Error('Could not read your favourites. Please retry.'); }
    if (raw === null) return [];
    let parsed: unknown;
    try { parsed = JSON.parse(raw); }
    catch { throw new Error('Saved favourites contain unreadable JSON. The original data has been kept. Repair this account’s stored data, then retry.'); }
    return validateArticles(parsed);
  },
  async save(userId, articles) {
    // Whitelist metadata and validate before storing; no tokens or extra fields are saved.
    const metadata = validateArticles(articles);
    try { await AsyncStorage.setItem(favouritesStorageKey(userId), JSON.stringify(metadata)); }
    catch { throw new Error('Your latest favourites could not be saved on this device. Keep Orbit open and retry.'); }
  },
};
