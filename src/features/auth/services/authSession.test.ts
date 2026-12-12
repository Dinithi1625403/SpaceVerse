// Check secure storage ordering, token verification, and recoverable session failures.
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { clearAuthenticatedUser, setAuthenticatedUser } from '../authSlice';
import { AuthApiError, getCurrentUser, loginUser } from './authApi';
import { restoreSession, signInSession, signOutSession } from './authSession';
import { getToken, removeToken, saveToken } from './tokenStorage';

jest.mock('./authApi', () => ({
  ...jest.requireActual('./authApi'),
  loginUser: jest.fn(),
  getCurrentUser: jest.fn(),
}));
jest.mock('./tokenStorage', () => ({
  getToken: jest.fn(), saveToken: jest.fn(), removeToken: jest.fn(),
}));

const profile = { id: 1, username: 'emilys', firstName: 'Emily' };
const user = { ...profile, lastName: 'Johnson', email: 'emily@example.com' };
const loginResponse = { ...user, accessToken: 'test-access', refreshToken: 'test-refresh' };
const makeStore = () => configureStore({ reducer: { auth: authReducer } });

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(loginUser).mockResolvedValue(loginResponse);
  jest.mocked(getCurrentUser).mockResolvedValue(user);
  jest.mocked(saveToken).mockResolvedValue(undefined);
  jest.mocked(removeToken).mockResolvedValue(undefined);
});

test('login saves securely before the profile is dispatched to Redux', async () => {
  let finishSaving!: () => void;
  jest.mocked(saveToken).mockReturnValue(new Promise<void>(resolve => { finishSaving = resolve; }));
  const store = makeStore();
  const pending = signInSession('emilys', 'password').then(result => store.dispatch(setAuthenticatedUser(result)));
  await Promise.resolve();
  expect(saveToken).toHaveBeenCalledWith('test-access');
  expect(store.getState().auth.user).toBeNull();
  finishSaving();
  await pending;
  expect(store.getState().auth.user).toEqual(profile);
});

test('failed secure save prevents authentication', async () => {
  jest.mocked(saveToken).mockRejectedValue(new Error('storage failed'));
  const store = makeStore();
  await expect(signInSession('emilys', 'password').then(result => store.dispatch(setAuthenticatedUser(result)))).rejects.toThrow('storage failed');
  expect(store.getState().auth.user).toBeNull();
});

test('invalid credentials neither save a token nor authenticate', async () => {
  jest.mocked(loginUser).mockRejectedValue(new AuthApiError('Invalid credentials', 400));
  await expect(signInSession('emilys', 'wrong')).rejects.toThrow('Invalid credentials');
  expect(saveToken).not.toHaveBeenCalled();
});

test('missing stored token does not make a verification request', async () => {
  jest.mocked(getToken).mockResolvedValue(null);
  expect(await restoreSession()).toBeNull();
  expect(getCurrentUser).not.toHaveBeenCalled();
});

test('restoration verifies the stored token before updating Redux', async () => {
  jest.mocked(getToken).mockResolvedValue('saved-token');
  const store = makeStore();
  const result = await restoreSession();
  if (result) store.dispatch(setAuthenticatedUser(result));
  expect(getCurrentUser).toHaveBeenCalledWith('saved-token');
  expect(store.getState().auth.user).toEqual(profile);
});

test.each([401, 403])('invalid session HTTP %i removes the token', async status => {
  jest.mocked(getToken).mockResolvedValue('invalid');
  jest.mocked(getCurrentUser).mockRejectedValue(new AuthApiError('Expired', status));
  expect(await restoreSession()).toBeNull();
  expect(removeToken).toHaveBeenCalledTimes(1);
});

test.each([new Error('offline'), new AuthApiError('Unavailable', 503)])('temporary restoration failure preserves token and permits retry (%s)', async error => {
  jest.mocked(getToken).mockResolvedValue('valid-token');
  jest.mocked(getCurrentUser).mockRejectedValueOnce(error);
  await expect(restoreSession()).rejects.toThrow(error.message);
  expect(removeToken).not.toHaveBeenCalled();
  expect(await restoreSession()).toEqual(profile);
});

test('storage read failure prevents authentication without deleting anything', async () => {
  jest.mocked(getToken).mockRejectedValue(new Error('read failed'));
  await expect(restoreSession()).rejects.toThrow('read failed');
  expect(getCurrentUser).not.toHaveBeenCalled();
  expect(removeToken).not.toHaveBeenCalled();
});

test('failed invalid-token removal remains an error for retry', async () => {
  jest.mocked(getToken).mockResolvedValue('invalid');
  jest.mocked(getCurrentUser).mockRejectedValue(new AuthApiError('Expired', 401));
  jest.mocked(removeToken).mockRejectedValue(new Error('delete failed'));
  await expect(restoreSession()).rejects.toThrow('delete failed');
});

test('successful logout removes storage before clearing Redux', async () => {
  const store = makeStore();
  store.dispatch(setAuthenticatedUser(profile));
  let finishRemoving!: () => void;
  jest.mocked(removeToken).mockReturnValue(new Promise<void>(resolve => { finishRemoving = resolve; }));
  const pending = signOutSession().then(() => store.dispatch(clearAuthenticatedUser()));
  expect(store.getState().auth.user).toEqual(profile);
  finishRemoving();
  await pending;
  expect(store.getState().auth.user).toBeNull();
});

test('failed logout preserves Redux user so the UI can retry', async () => {
  const store = makeStore();
  store.dispatch(setAuthenticatedUser(profile));
  jest.mocked(removeToken).mockRejectedValue(new Error('delete failed'));
  await expect(signOutSession().then(() => store.dispatch(clearAuthenticatedUser()))).rejects.toThrow('delete failed');
  expect(store.getState().auth.user).toEqual(profile);
});
