// Check article card content, navigation callbacks, and empty or error states.
import { isValidElement, type ReactNode } from 'react';
import SpaceCard from '../../../components/SpaceCard';
import ArticleState from './ArticleState';

jest.mock('../../../theme/useTheme', () => ({ useTheme: () => jest.requireActual<typeof import('../../../theme/tokens')>('../../../theme/tokens').getTheme('dark') }));

function textContent(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textContent).join(' ');
  if (isValidElement<{ children?: ReactNode }>(node)) return textContent(node.props.children);
  return '';
}

test('card presents article content and invokes its navigation callback', () => {
  const navigate = jest.fn();
  const item = { id: 42, title: 'Orbiting Earth', news_site: 'Science Desk', summary: 'A real discovery.', published_at: '2026-12-12T06:00:00Z' };
  const card = SpaceCard({ item, onPress: () => navigate('Details', { id: item.id }) });
  const content = textContent(card);
  for (const expected of ['Orbiting Earth', 'Science Desk', 'A real discovery.', '12 Dec 2026']) expect(content).toContain(expected);
  const children = card.props.children as ReactNode[];
  const story = children[0];
  if (!isValidElement<{ onPress: () => void }>(story)) throw new Error('Article action missing');
  story.props.onPress();
  expect(navigate).toHaveBeenCalledWith('Details', { id: 42 });
});

test('card handles missing optional fields', () => {
  const card = SpaceCard({ item: { id: 42 }, onPress: jest.fn() });
  expect(textContent(card)).toContain('Untitled article');
  expect(textContent(card)).toContain('Date unavailable');
});

test('error state includes a working retry action', () => {
  const retry = jest.fn();
  const state = ArticleState({ title: 'Unable to load', onRetry: retry });
  expect(textContent(state)).toContain('Unable to load');
  const children = state.props.children as ReactNode[];
  const button = children.find((child) => isValidElement<{ onPress?: () => void }>(child) && !!child.props.onPress);
  if (!isValidElement<{ onPress: () => void }>(button)) throw new Error('Retry button missing');
  button.props.onPress();
  expect(retry).toHaveBeenCalledTimes(1);
});

test('empty state explains the absence of stories', () => {
  expect(textContent(ArticleState({ title: 'No stories', message: 'Pull down to check again.' }))).toContain('Pull down to check again.');
});
