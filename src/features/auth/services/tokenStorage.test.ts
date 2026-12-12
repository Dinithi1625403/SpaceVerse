// Check secure storage keys and propagation of write or deletion failures.
import * as SecureStore from 'expo-secure-store';
import { getToken, removeToken, saveToken } from './tokenStorage';
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
beforeEach(() => jest.resetAllMocks());
test('uses the same secure key to save, retrieve and remove sessions', async () => {
 jest.mocked(SecureStore.getItemAsync).mockResolvedValue('test-token');
 await saveToken('test-token'); expect(await getToken()).toBe('test-token'); await removeToken();
 expect(SecureStore.setItemAsync).toHaveBeenCalledWith('accessToken', 'test-token');
 expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('accessToken');
});
test('reports secure write failures', async () => {
 jest.mocked(SecureStore.setItemAsync).mockRejectedValue(new Error('native error'));
 await expect(saveToken('test')).rejects.toThrow('securely save');
});
test('reports secure deletion failures so logout can retry', async () => {
 jest.mocked(SecureStore.deleteItemAsync).mockRejectedValue(new Error('native error'));
 await expect(removeToken()).rejects.toThrow('retry logout');
});
