// Check photo rollback, ownership validation, and cleanup of unreferenced files.
import { photoStorage, resolvePhotoUri } from './photoStorage';
import { validPhotoPath } from './photoPaths';

const mockFiles = new Map<string, number>();
const mockDirectories = new Set<string>();
const mockCopy = jest.fn();
const mockDelete = jest.fn();
jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) { this.uri = parts.map((part) => typeof part === 'string' ? part : part.uri).join('/'); }
    get name() { return this.uri.split('/').pop() || ''; }
    get exists() { return mockFiles.has(this.uri); }
    get size() { return mockFiles.get(this.uri) ?? 0; }
    async copy(destination: MockFile) { await mockCopy(this.uri, destination.uri); mockFiles.set(destination.uri, this.size); }
    async delete() { await mockDelete(this.uri); mockFiles.delete(this.uri); }
  }
  class MockDirectory {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) { this.uri = parts.map((part) => typeof part === 'string' ? part : part.uri).join('/'); }
    get name() { return this.uri.split('/').pop() || ''; }
    get exists() { return mockDirectories.has(this.uri); }
    create() { mockDirectories.add(this.uri); }
    list() {
      const isChild = (uri: string) => uri.slice(0, uri.lastIndexOf('/')) === this.uri;
      return [...Array.from(mockDirectories).filter(isChild).map((uri) => new MockDirectory(uri)), ...Array.from(mockFiles.keys()).filter(isChild).map((uri) => new MockFile(uri))];
    }
  }
  return { File: MockFile, Directory: MockDirectory, Paths: { document: { uri: 'file:///documents' } } };
});
const photo = { id: 'photo_123456789', path: 'user-1/article-42/photo_123456789.jpg', createdAt: '2026-12-12T10:00:00Z' };
beforeEach(() => { mockFiles.clear(); mockDirectories.clear(); mockCopy.mockReset().mockResolvedValue(undefined); mockDelete.mockReset().mockResolvedValue(undefined); });

test('copies to persistent account/article path and never deletes source', async () => {
  mockFiles.set('file:///cache/a.jpg', 100);
  const result = await photoStorage.copy(1, 42, { uri: 'file:///cache/a.jpg', extension: 'jpg' });
  expect(validPhotoPath(1, 42, result.id, result.path)).toBe(true);
  expect(resolvePhotoUri(1, 42, result)).toBe(`file:///documents/orbit-photos/${result.path}`);
  await photoStorage.remove(1, 42, result);
  expect(mockFiles.has('file:///cache/a.jpg')).toBe(true);
  expect(mockDelete).not.toHaveBeenCalledWith('file:///cache/a.jpg');
});

test('missing photo resolves to a graceful unavailable state; removal is idempotent', async () => {
  expect(resolvePhotoUri(1, 42, photo)).toBeUndefined();
  await photoStorage.remove(1, 42, photo);
  expect(mockDelete).not.toHaveBeenCalled();
});

test('rejects traversal, absolute and other-account paths before deletion', async () => {
  for (const path of ['../secret.jpg', 'file:///gallery/photo.jpg', 'user-2/article-42/photo_123456789.jpg']) {
    await expect(photoStorage.remove(1, 42, { ...photo, path })).rejects.toThrow('Invalid photograph path');
  }
  expect(mockDelete).not.toHaveBeenCalled();
});

test('failed partial copies are removed and copy errors are reported', async () => {
  mockCopy.mockImplementationOnce(async (_source: string, target: string) => { mockFiles.set(target, 10); throw new Error('Disk full'); });
  await expect(photoStorage.copy(1, 42, { uri: 'file:///cache/a.jpg', extension: 'jpg' })).rejects.toThrow('Disk full');
  expect(mockFiles.size).toBe(0);
  expect(mockDelete).toHaveBeenCalledTimes(1);
});

test('oversized persistent copies are rejected and cleaned up', async () => {
  mockFiles.set('file:///cache/huge.jpg', 9 * 1024 * 1024);
  await expect(photoStorage.copy(1, 42, { uri: 'file:///cache/huge.jpg', extension: 'jpg' })).rejects.toThrow('8 MB');
  expect(mockFiles.size).toBe(1);
});

test('cleanup removes only unreferenced app-owned files for the selected account', async () => {
  const base = 'file:///documents/orbit-photos';
  mockDirectories.add(`${base}/user-1`);
  mockDirectories.add(`${base}/user-1/article-42`);
  const orphan = `${base}/user-1/article-42/orphan_12345678.jpg`;
  const retained = `${base}/${photo.path}`;
  const foreign = `${base}/user-2/article-42/orphan_12345678.jpg`;
  mockFiles.set(orphan, 10); mockFiles.set(retained, 10); mockFiles.set(foreign, 10);
  await photoStorage.cleanup(1, { 42: { articleId: 42, title: 'Space', note: '', photos: [photo], updatedAt: photo.createdAt } });
  expect(mockFiles.has(orphan)).toBe(false);
  expect(mockFiles.has(retained)).toBe(true);
  expect(mockFiles.has(foreign)).toBe(true);
});
