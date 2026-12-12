// Verify authentication retains only public profile fields and clears on logout.
import { configureStore } from '@reduxjs/toolkit';
import authReducer, {
  clearAuthenticatedUser,
  selectAuthUser,
  selectIsAuthenticated,
  setAuthenticatedUser,
} from './authSlice';

const user = { id: 1, username: 'emilys', firstName: 'Emily' };

test('starts unauthenticated without a user', () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  expect(store.getState()).toEqual({ auth: { user: null } });
  expect(selectIsAuthenticated(store.getState())).toBe(false);
});

test('authentication updates the shared user and derived status', () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  store.dispatch(setAuthenticatedUser(user));
  expect(selectAuthUser(store.getState())).toEqual(user);
  expect(selectIsAuthenticated(store.getState())).toBe(true);
});

test('logout clears the user and derived authentication status', () => {
  const signedIn = authReducer(undefined, setAuthenticatedUser(user));
  expect(authReducer(signedIn, clearAuthenticatedUser())).toEqual({ user: null });
  expect(signedIn.user).toEqual(user);
});

test('action preparation excludes passwords and both token types', () => {
  const apiResult = { ...user, password: 'secret', accessToken: 'access', refreshToken: 'refresh' };
  expect(setAuthenticatedUser(apiResult)).toEqual({ type: 'auth/setAuthenticatedUser', payload: user });
});

test('reducer whitelists profile fields even when an action bypasses preparation', () => {
  const payload = { ...user, password: 'secret', accessToken: 'access', refreshToken: 'refresh' };
  const state = authReducer(undefined, { type: setAuthenticatedUser.type, payload });
  expect(state).toEqual({ user });
});

test('replaces the previous user rather than retaining stale profile fields', () => {
  const signedIn = authReducer(undefined, setAuthenticatedUser(user));
  const nextUser = { id: 2, username: 'new-explorer', firstName: 'Alex' };
  expect(authReducer(signedIn, setAuthenticatedUser(nextUser))).toEqual({ user: nextUser });
});
