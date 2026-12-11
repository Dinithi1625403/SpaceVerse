import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AuthApiError, getCurrentUser, loginUser } from './services/authApi';
import { getToken, removeToken, saveToken } from './services/tokenStorage';
import type { User } from './types';
type AuthState = { user: User | null; restoring: boolean; restoreError?: string; restore: () => Promise<void>; signIn: (username: string, password: string) => Promise<void>; signOut: () => Promise<void> };
const AuthContext = createContext<AuthState | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
 const [user, setUser] = useState<User | null>(null);
 const [restoring, setRestoring] = useState(true);
 const [restoreError, setRestoreError] = useState<string>();
 const restore = useCallback(async () => {
  try {
   const token = await getToken();
   setUser(token ? await getCurrentUser(token) : null);
  } catch (error) {
   if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
    try { await removeToken(); setUser(null); }
    catch (storageError) { setRestoreError(storageError instanceof Error ? storageError.message : 'Unable to clear session.'); }
   } else { setRestoreError(error instanceof Error ? error.message : 'Unable to restore session.'); }
  } finally { setRestoring(false); }
 }, []);
 // Startup synchronizes external secure storage and the server; updates follow awaited I/O.
 // eslint-disable-next-line react-hooks/set-state-in-effect
 useEffect(() => { void restore(); }, [restore]);
 async function signIn(username: string, password: string) {
  const result = await loginUser(username, password);
  await saveToken(result.accessToken);
  setUser({ id: result.id, username: result.username, firstName: result.firstName, lastName: result.lastName, email: result.email });
 }
 async function signOut() {
  // Only switch flows after secure deletion succeeds.
  await removeToken(); setUser(null);
 }
 // This small boundary can later be backed by Redux Toolkit without changing screens.
 return <AuthContext.Provider value={{ user, restoring, restoreError, restore: async () => { setRestoring(true); setRestoreError(undefined); await restore(); }, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
 const context = useContext(AuthContext);
 if (!context) throw new Error('useAuth must be used inside AuthProvider');
 return context;
}
