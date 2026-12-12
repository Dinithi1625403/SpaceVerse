// Cover required fields, email formatting, password length, and confirmation matching.
import { validateLogin, validateRegistration } from './validation';
const valid = { firstName: 'Emily', lastName: 'Johnson', username: 'emilys', email: 'emily@example.com', password: 'emilyspass', confirmPassword: 'emilyspass' };
test('rejects whitespace-only username and password', () => {
 expect(validateLogin({ username: '  ', password: '\t' })).toEqual({ username: 'Username is required.', password: 'Password is required.' });
});
test('rejects malformed email', () => { expect(validateRegistration({ ...valid, email: 'wrong@' }).email).toBeDefined(); });
test('rejects passwords shorter than eight characters', () => { expect(validateRegistration({ ...valid, password: 'short' }).password).toBeDefined(); });
test('rejects mismatched confirmation', () => { expect(validateRegistration({ ...valid, confirmPassword: 'different' }).confirmPassword).toBeDefined(); });
test('accepts valid registration with surrounding name and email whitespace', () => { expect(validateRegistration({ ...valid, firstName: ' Emily ', email: ' emily@example.com ' })).toEqual({}); });
test('accepts eight-character passwords', () => { expect(validateRegistration({ ...valid, password: '12345678', confirmPassword: '12345678' })).toEqual({}); });
