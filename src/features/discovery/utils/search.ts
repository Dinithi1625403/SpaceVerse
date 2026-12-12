// Filter loaded article metadata by search text and keyword-based categories.
import type { SpaceArticle } from '../types/article';
export const categories = ['All', 'Astronomy', 'Space Missions', 'NASA', 'SpaceX', 'Science', 'Technology'] as const;
export type ArticleCategory = typeof categories[number];
const patterns: Record<Exclude<ArticleCategory, 'All'>, RegExp> = {
  Astronomy: /\b(astronomy|galaxy|galaxies|star|stars|telescope|planet|planets|cosmos)\b/i,
  'Space Missions': /\b(mission|missions|launch|rocket|spacecraft|satellite|orbit|orbital)\b/i,
  NASA: /\bnasa\b/i, SpaceX: /\bspacex\b/i,
  Science: /\b(science|scientific|research|discovery|study)\b/i,
  Technology: /\b(technology|engineering|robot|robotics|software|hardware|engine)\b/i,
};
export function filterArticles(articles: SpaceArticle[], search: string, category: ArticleCategory = 'All'): SpaceArticle[] {
  const term = search.trim().toLocaleLowerCase();
  return articles.filter((article) => {
    const content = `${article.title || ''} ${article.summary || ''} ${article.news_site || ''}`;
    return (!term || content.toLocaleLowerCase().includes(term)) && (category === 'All' || patterns[category].test(content));
  });
}
