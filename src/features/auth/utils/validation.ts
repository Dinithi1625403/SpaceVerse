// Return field-specific validation errors before submitting authentication forms.
import type { RegistrationInput } from '../types';
export type LoginInput = { username: string; password: string };
export type FieldErrors<T> = Partial<Record<keyof T, string>>;
export function validateLogin(input: LoginInput): FieldErrors<LoginInput> {
 const errors: FieldErrors<LoginInput> = {};
 if (!input.username.trim()) errors.username = 'Username is required.';
 if (!input.password.trim()) errors.password = 'Password is required.';
 return errors;
}
export function validateRegistration(input: RegistrationInput): FieldErrors<RegistrationInput> {
 const errors: FieldErrors<RegistrationInput> = {};
 for (const key of Object.keys(input) as (keyof RegistrationInput)[]) {
  if (!input[key].trim()) errors[key] = 'This field is required.';
 }
 if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) errors.email = 'Enter a valid email address.';
 if (input.password.trim() && input.password.length < 8) errors.password = 'Use at least eight characters.';
 if (input.confirmPassword.trim() && input.password !== input.confirmPassword) errors.confirmPassword = 'Passwords must match.';
 return errors;
}
