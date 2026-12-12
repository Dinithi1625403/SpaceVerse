// Check request fields, response validation, and distinct authentication failures.
import { AuthApiError, getCurrentUser, loginUser, registerUser } from './authApi';
const mockFetch = jest.fn();
const user = { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson', email: 'emily@example.com' };
const originalFetch = globalThis.fetch;
beforeEach(() => { globalThis.fetch = mockFetch; mockFetch.mockReset(); });
afterEach(() => { globalThis.fetch = originalFetch; jest.restoreAllMocks(); });
test('login trims username but preserves password characters', async () => {
 mockFetch.mockResolvedValue({ ok: true, json: async () => ({ ...user, accessToken: 'test-access', refreshToken: 'test-refresh' }) });
 await loginUser(' emilys ', ' pass word ');
 expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({ username: 'emilys', password: ' pass word ' });
});
test('invalid authentication exposes status for session cleanup', async () => {
 mockFetch.mockResolvedValue({ ok: false, status: 401 });
 await expect(getCurrentUser('test')).rejects.toMatchObject({ status: 401 });
});
test('network failure remains distinct from invalid authentication', async () => {
 mockFetch.mockRejectedValue(new TypeError('offline'));
 try { await getCurrentUser('test'); throw new Error('Expected rejection'); }
 catch (error) { expect(error).not.toBeInstanceOf(AuthApiError); expect((error as Error).message).toContain('connection'); }
});
test('server failure does not classify session as invalid', async () => {
 mockFetch.mockResolvedValue({ ok: false, status: 503 });
 await expect(getCurrentUser('test')).rejects.toMatchObject({ status: 503 });
});
test('rejects malformed successful login responses', async () => {
 mockFetch.mockResolvedValue({ ok: true, json: async () => user });
 await expect(loginUser('emilys', 'password')).rejects.toThrow('invalid login response');
});
test('registration excludes password confirmation and trims profile fields', async () => {
 mockFetch.mockResolvedValue({ ok: true, json: async () => user });
 await registerUser({ ...user, firstName: ' Emily ', password: 'password', confirmPassword: 'password' });
 const body = JSON.parse(mockFetch.mock.calls[0][1].body);
 expect(body.confirmPassword).toBeUndefined(); expect(body.firstName).toBe('Emily');
});
