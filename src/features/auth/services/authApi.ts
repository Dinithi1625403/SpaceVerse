// Validate authentication responses and preserve HTTP status for recovery decisions.
import type { LoginResponse, RegistrationInput, User } from '../types';
export class AuthApiError extends Error {
 constructor(message: string, public status: number) { super(message); }
}
async function request(path: string, init?: RequestInit): Promise<unknown> {
 const controller = new AbortController();
 const timeout = setTimeout(() => controller.abort(), 15000);
 try {
  const response = await fetch('https://dummyjson.com' + path, { ...init, signal: controller.signal });
  if (!response.ok) {
   const message = response.status === 401 || response.status === 403
    ? 'Your session has expired. Please sign in again.'
    : response.status === 400 ? 'Check your details and try again.' : 'The service is unavailable. Please retry.';
   throw new AuthApiError(message, response.status);
  }
  return await response.json();
 } catch (error) {
  if (error instanceof AuthApiError) throw error;
  throw new Error('Unable to connect. Check your connection and try again.');
 } finally { clearTimeout(timeout); }
}
function isUser(value: unknown): value is User {
 if (!value || typeof value !== 'object') return false;
 const user = value as Record<string, unknown>;
 return typeof user.id === 'number' && ['username', 'firstName', 'lastName', 'email'].every(key => typeof user[key] === 'string');
}
export async function loginUser(username: string, password: string): Promise<LoginResponse> {
 const result = await request('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: username.trim(), password }) });
 if (!isUser(result) || !('accessToken' in result) || typeof result.accessToken !== 'string' || !result.accessToken || !('refreshToken' in result) || typeof result.refreshToken !== 'string') throw new Error('The service returned an invalid login response.');
 return result as LoginResponse;
}
export async function getCurrentUser(token: string): Promise<User> {
 const result = await request('/auth/me', { headers: { Authorization: 'Bearer ' + token } });
 if (!isUser(result)) throw new Error('The service returned an invalid user response.');
 return result;
}
export async function registerUser(input: RegistrationInput): Promise<User> {
 // DummyJSON simulates creation; it does not persist a new account.
 const fields = { firstName: input.firstName.trim(), lastName: input.lastName.trim(), username: input.username.trim(), email: input.email.trim(), password: input.password };
 const result = await request('/users/add', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields) });
 if (!isUser(result)) throw new Error('The service returned an invalid registration response.');
 return result;
}
