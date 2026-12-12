// Describe authentication profiles, token responses, and registration input.
export type User = { id: number; username: string; firstName: string; lastName: string; email: string };
export type LoginResponse = User & { accessToken: string; refreshToken: string };
export type RegistrationInput = { firstName: string; lastName: string; username: string; email: string; password: string; confirmPassword: string };
