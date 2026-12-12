// Check combined search and category matching without mutating loaded articles.
import { filterArticles } from './search';
const articles = [{ id: 1, title: 'A telescope discovery', summary: 'NASA scientific research', news_site: 'Science desk' }, { id: 2, title: 'A rocket launch', summary: 'SpaceX mission technology', news_site: 'Orbital news' }, { id: 3 }];
test('search matches title, summary and source without changing the loaded collection', () => {
  expect(filterArticles(articles, 'TELESCOPE').map((item) => item.id)).toEqual([1]);
  expect(filterArticles(articles, 'nasa').map((item) => item.id)).toEqual([1]);
  expect(filterArticles(articles, 'orbital news').map((item) => item.id)).toEqual([2]);
  expect(filterArticles(articles, '')).toHaveLength(3);
});
test('keyword categories and search combine; empty metadata remains safe', () => {
  expect(filterArticles(articles, '', 'Astronomy').map((item) => item.id)).toEqual([1]);
  expect(filterArticles(articles, '', 'Space Missions').map((item) => item.id)).toEqual([2]);
  expect(filterArticles(articles, 'nasa', 'SpaceX')).toEqual([]);
  expect(filterArticles(articles, '', 'Technology').map((item) => item.id)).toEqual([2]);
});
