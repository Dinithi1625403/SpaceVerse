// Keep token reads, writes, and removal behind the secure storage service.
import * as SecureStore from 'expo-secure-store';
const TOKEN_KEY = 'accessToken';
export async function saveToken(token: string) {
 try { await SecureStore.setItemAsync(TOKEN_KEY, token); }
 catch { throw new Error('Unable to securely save your session. Please retry.'); }
}
export async function getToken() {
 try { return await SecureStore.getItemAsync(TOKEN_KEY); }
 catch { throw new Error('Unable to read your saved session. Please retry.'); }
}
export async function removeToken() {
 try { await SecureStore.deleteItemAsync(TOKEN_KEY); }
 catch { throw new Error('Unable to remove your saved session. Please retry logout.'); }
}
