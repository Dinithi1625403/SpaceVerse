// Share note limits, attachment metadata, and session-bound operation contracts.
import type { AuthState } from '../auth/authSlice';
import type { FavouritesState } from '../favourites/favouritesSlice';

export const NOTE_LIMIT = 1000;
export const PHOTO_LIMIT = 4;
export const ACCOUNT_PHOTO_LIMIT = 40;
export const ENTRY_LIMIT = 100;
export const PHOTO_BYTE_LIMIT = 8 * 1024 * 1024;
export type PhotoAttachment = { id: string; path: string; createdAt: string };
export type NoteEntry = { articleId: number; title: string; note: string; photos: PhotoAttachment[]; updatedAt: string };
export type NoteEntries = Record<number, NoteEntry>;
export type NoteTarget = { userId: number; version: number; articleId: number };
export type NotesState = {
  userId: number | null;
  version: number;
  hydration: 'idle' | 'loading' | 'ready' | 'error';
  entries: NoteEntries;
  busy: boolean;
  requestId: string | null;
  error: string | null;
  warning: string | null;
  canOpenSettings: boolean;
};
export type NotesRootState = { auth: AuthState; favourites: FavouritesState; notes: NotesState };
export type NotesChange = NoteTarget & (
  { kind: 'saveNote'; note: string } | { kind: 'deleteNote' } |
  { kind: 'addPhoto'; source: 'camera' | 'gallery' } |
  { kind: 'removePhoto'; photoId: string } | { kind: 'deleteEntry' } | { kind: 'cleanup' }
);
export function matchesNotesSession(state: NotesRootState, target: NoteTarget): boolean {
  return state.auth.user?.id === target.userId && state.notes.userId === target.userId && state.notes.version === target.version && state.notes.hydration === 'ready';
}
export function validNote(note: string): string {
  const trimmed = note.trim();
  if (!trimmed) throw new Error('Write a note before saving.');
  if (note.length > NOTE_LIMIT) throw new Error(`Notes can contain at most ${NOTE_LIMIT} characters.`);
  return trimmed;
}

export class PhotoPermissionError extends Error {
  constructor(public canOpenSettings: boolean) { super('Camera permission is needed to take a photograph. You can still use Gallery.'); }
}
