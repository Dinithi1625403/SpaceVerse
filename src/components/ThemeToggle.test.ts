// Check toggle accessibility, hydration guards, and themed button text colors.
import ThemeToggle from './ThemeToggle';
import AppButton from './AppButton';
import themeReducer, { requestThemeHydration, restoreTheme, toggleTheme, type ThemeState } from '../theme/themeSlice';
import { getTheme } from '../theme/tokens';

let mockState: { theme: ThemeState };
const mockDispatch = jest.fn();
jest.mock('../store/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: { theme: ThemeState }) => unknown) => selector(mockState),
}));
function hydrate(mode: 'dark' | 'light') {
  const loading = themeReducer(undefined, requestThemeHydration());
  mockState = { theme: themeReducer(loading, restoreTheme({ version: loading.loadVersion, mode })) };
}
beforeEach(() => { mockDispatch.mockReset(); });

test.each(['dark', 'light'] as const)('%s toggle shows the next-mode icon and dispatches the shared action', (mode) => {
  hydrate(mode);
  const button = ThemeToggle();
  expect(button.props.children.props.name).toBe(mode === 'dark' ? 'sun' : 'moon');
  expect(button.props.accessibilityRole).toBe('switch');
  expect(button.props.accessibilityState.checked).toBe(mode === 'dark');
  expect(button.props.accessibilityHint).toBe(mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  button.props.onPress();
  expect(mockDispatch).toHaveBeenCalledWith(toggleTheme());
});

test('toggle is disabled while hydration is incomplete', () => {
  mockState = { theme: themeReducer(undefined, requestThemeHydration()) };
  expect(ThemeToggle().props.disabled).toBe(true);
});

test.each(['dark', 'light'] as const)('%s primary buttons retain contrasting text while secondary buttons use the active text token', (mode) => {
  hydrate(mode);
  const primary = AppButton({ title: 'Save', onPress: jest.fn() });
  const secondary = AppButton({ title: 'Back', secondary: true, onPress: jest.fn() });
  const colors = getTheme(mode).colors;
  expect(primary.props.children.props.style).toEqual(expect.arrayContaining([{ color: colors.buttonText }]));
  expect(secondary.props.children.props.style).toEqual(expect.arrayContaining([{ color: colors.text }]));
  expect(primary.props.style({ pressed: false })).toEqual(expect.arrayContaining([expect.objectContaining({ backgroundColor: colors.button })]));
});
