// Check shared controls remain accessible and interactive in both theme modes.
import { render, screen, userEvent } from '@testing-library/react-native';
import AppButton from './AppButton';
import AppInput from './AppInput';
import type { ThemeMode } from '../theme';

let mockMode: ThemeMode = 'dark';
jest.mock('../theme/useTheme', () => ({
  useTheme: () => jest.requireActual<typeof import('../theme/tokens')>('../theme/tokens').getTheme(mockMode),
}));
jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));

describe.each(['dark', 'light'] as const)('%s accessible controls', (mode) => {
  beforeEach(() => { mockMode = mode; });

  test('an icon action retains its name and runs once per press', async () => {
    const press = jest.fn();
    await render(<AppButton title="Camera" icon="camera" onPress={press} />);
    await userEvent.setup().press(screen.getByRole('button', { name: 'Camera' }));
    expect(press).toHaveBeenCalledTimes(1);
  });

  test('a loading action retains its name and cannot submit again', async () => {
    const press = jest.fn();
    await render(<AppButton title="Sign In" icon="arrow-right" loading onPress={press} />);
    const action = screen.getByRole('button', { name: 'Sign In' });
    expect(action).toBeDisabled();
    expect(action).toHaveProp('accessibilityState', expect.objectContaining({ busy: true }));
    await userEvent.setup().press(action);
    expect(press).not.toHaveBeenCalled();
  });

  test('password visibility is reversible and inline validation stays available', async () => {
    await render(<AppInput label="Password" icon="lock" password value="demo password" error="Check your password." />);
    const user = userEvent.setup();
    expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
    await user.press(screen.getByRole('button', { name: 'Show Password' }));
    expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', false);
    await user.press(screen.getByRole('button', { name: 'Hide Password' }));
    expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
    expect(screen.getByText('Check your password.')).toBeVisible();
  });
});
