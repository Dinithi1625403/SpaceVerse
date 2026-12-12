// Coordinate verified sessions while keeping credentials outside Redux.
import type { AuthUser } from '../authSlice';
import { AuthApiError, getCurrentUser, loginUser } from './authApi';
import { getToken, removeToken, saveToken } from './tokenStorage';

function publicProfile(user: AuthUser): AuthUser {
  return { id: user.id, username: user.username, firstName: user.firstName };
}

// Return a profile only after secure saving succeeds. Credentials stay outside Redux.
export async function signInSession(username: string, password: string): Promise<AuthUser> {
  const result = await loginUser(username, password);
  await saveToken(result.accessToken);
  return publicProfile(result);
}

export async function restoreSession(): Promise<AuthUser | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    return publicProfile(await getCurrentUser(token));
  } catch (error) {
    if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
      await removeToken();
      return null;
    }
    // Connectivity, server and storage errors leave the token available for retry.
    throw error;
  }
}

export async function signOutSession(): Promise<void> {
  await removeToken();
}
