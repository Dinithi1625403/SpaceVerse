// Cover UTC dates and rejection of unsupported or malformed article links.
import { formatPublicationDate, safeArticleUrl } from './article';

test('formats publication dates consistently in UTC', () => {
  expect(formatPublicationDate('2026-12-12T23:30:00Z')).toBe('12 Dec 2026');
});

test.each([undefined, null, '', 'not-a-date'])('handles unavailable date %s', (value) => {
  expect(formatPublicationDate(value)).toBe('Date unavailable');
});

test('accepts only valid web links', () => {
  expect(safeArticleUrl('https://example.com/story')).toBe('https://example.com/story');
  expect(safeArticleUrl('http://example.com/story')).toBe('http://example.com/story');
  for (const url of [null, undefined, '', 'broken', 'javascript:alert(1)', 'file:///secret']) {
    expect(safeArticleUrl(url)).toBeUndefined();
  }
});
