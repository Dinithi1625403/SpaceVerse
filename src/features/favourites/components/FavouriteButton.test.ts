// Check hydration guards and keep saving separate from article navigation.
import { isValidElement, type ReactNode } from 'react';
import FavouriteButton from '../../../components/FavouriteButton';
import SpaceCard from '../../../components/SpaceCard';
import notesReducer from '../../notes/notesSlice';
import favouritesReducer, { restoreFavourites, toggleFavourite } from '../favouritesSlice';
import { setAuthenticatedUser } from '../../auth/authSlice';
import { spaceApi } from '../../discovery/services/spaceAPI';
import themeReducer from '../../../theme/themeSlice';
import type { RootState } from '../../../store/store';

let mockState: RootState;
const mockDispatch = jest.fn();
jest.mock('../../../store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: RootState) => unknown) => selector(mockState),
}));
const user = { id: 1, username: 'emilys', firstName: 'Emily' };
const article = { id: 42, title: 'Space discovery' };
beforeEach(() => {
  mockDispatch.mockReset();
  mockState = {
    auth: { user },
    theme: themeReducer(undefined, { type: 'init' }),
    notes: notesReducer(undefined, { type: 'init' }),
    favourites: favouritesReducer(undefined, setAuthenticatedUser(user)),
    spaceApi: spaceApi.reducer(undefined, { type: 'init' }),
  };
});
function hydrate() {
  mockState.favourites = favouritesReducer(mockState.favourites, restoreFavourites({ userId: 1, version: mockState.favourites.version, articles: [] }));
}

test('heart is disabled while restoring favourites', () => {
  const button = FavouriteButton({ article });
  expect(button.props.disabled).toBe(true);
  expect(button.props.accessibilityState).toEqual({ selected: false, disabled: true });
});

test('shared button reads Redux status and dispatches an immediate toggle', () => {
  hydrate();
  const button = FavouriteButton({ article });
  expect(button.props.accessibilityLabel).toBe('Save Space discovery to favourites');
  button.props.onPress();
  expect(mockDispatch).toHaveBeenCalledWith(toggleFavourite(article));
  mockState.favourites = favouritesReducer(mockState.favourites, toggleFavourite(article));
  const anotherButton = FavouriteButton({ article });
  expect(anotherButton.props.accessibilityState.selected).toBe(true);
  expect(anotherButton.props.accessibilityLabel).toBe('Remove Space discovery from favourites');
});

test('card places the heart outside the article navigation Pressable', () => {
  const card = SpaceCard({ item: article, onPress: jest.fn() });
  const children = card.props.children as ReactNode[];
  const story = children[0];
  const footer = children[1];
  expect(isValidElement<{ onPress?: () => void }>(card) && card.props.onPress).toBeUndefined();
  if (!isValidElement<{ onPress: () => void }>(story)) throw new Error('Article action missing');
  expect(typeof story.props.onPress).toBe('function');
  if (!isValidElement<{ children: ReactNode }>(footer)) throw new Error('Card footer missing');
  const heart = footer.props.children;
  expect(isValidElement(heart) && heart.type).toBe(FavouriteButton);
});
