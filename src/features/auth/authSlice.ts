// Keep the public profile in Redux and derive sign-in status from it.
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';
import type { User } from './types';

export type AuthUser = Pick<User, 'id' | 'username' | 'firstName'>;
export type AuthState = { user: AuthUser | null };

const initialState: AuthState = { user: null };

function publicProfile(user: AuthUser): AuthUser {
  return { id: user.id, username: user.username, firstName: user.firstName };
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticatedUser: {
      // Whitelist fields in both the action and state, even if an API object has extras.
      prepare: (user: AuthUser) => ({ payload: publicProfile(user) }),
      reducer(state, action: PayloadAction<AuthUser>) {
        state.user = publicProfile(action.payload);
      },
    },
    clearAuthenticatedUser(state) {
      state.user = null;
    },
  },
});

export const { setAuthenticatedUser, clearAuthenticatedUser } = authSlice.actions;
export const selectAuthUser = (state: Pick<RootState, 'auth'>) => state.auth.user;
// Derive status from the user instead of maintaining a second, possibly conflicting flag.
export const selectIsAuthenticated = (state: Pick<RootState, 'auth'>) => state.auth.user !== null;
export default authSlice.reducer;
