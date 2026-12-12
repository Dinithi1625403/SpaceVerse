// Cover permission denial, cancellation, concurrent launches, and invalid selected images.
import * as ImagePicker from 'expo-image-picker';
import { photoPicker, selectedPhoto } from './photoPicker';

jest.mock('expo-image-picker', () => ({
  getCameraPermissionsAsync: jest.fn(), requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(), launchImageLibraryAsync: jest.fn(), requestMediaLibraryPermissionsAsync: jest.fn(),
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied', UNDETERMINED: 'undetermined' },
  UIImagePickerPreferredAssetRepresentationMode: { Compatible: 'compatible' },
}));
const asset: ImagePicker.ImagePickerAsset = { uri: 'file:///cache/photo.jpg', width: 200, height: 200, type: 'image', mimeType: 'image/jpeg' };
const denied = { status: ImagePicker.PermissionStatus.DENIED, granted: false, canAskAgain: true, expires: 'never' as const };
beforeEach(() => { jest.resetAllMocks(); });

test('denied camera permission does not launch camera', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValue(denied);
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue(denied);
  await expect(photoPicker.pick('camera')).rejects.toMatchObject({ canOpenSettings: false });
  expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
});

test('permanent denial offers settings without requesting again', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValue({ ...denied, canAskAgain: false });
  await expect(photoPicker.pick('camera')).rejects.toMatchObject({ canOpenSettings: true });
  expect(ImagePicker.requestCameraPermissionsAsync).not.toHaveBeenCalled();
});

test('granted camera captures a local image', async () => {
  jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValue({ ...denied, status: ImagePicker.PermissionStatus.GRANTED, granted: true });
  jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({ canceled: false, assets: [asset] });
  expect(await photoPicker.pick('camera')).toEqual({ uri: asset.uri, extension: 'jpg' });
});

test('gallery uses image-only system selection without broad permissions', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({ canceled: false, assets: [asset] });
  expect(await photoPicker.pick('gallery')).toEqual({ uri: asset.uri, extension: 'jpg' });
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ['images'], quality: 0.75, base64: false }));
  expect(ImagePicker.requestMediaLibraryPermissionsAsync).not.toHaveBeenCalled();
});

test('canceled selection returns no attachment', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({ canceled: true, assets: null });
  expect(await photoPicker.pick('gallery')).toBeNull();
});

test('picker errors are recoverable and concurrent launches are blocked', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockRejectedValueOnce(new Error('Picker unavailable')).mockResolvedValueOnce({ canceled: true, assets: null });
  const first = photoPicker.pick('gallery');
  await expect(photoPicker.pick('gallery')).rejects.toThrow('already open');
  await expect(first).rejects.toThrow('Picker unavailable');
  expect(await photoPicker.pick('gallery')).toBeNull();
});

test('missing, remote, unsupported and oversized assets fail safely', () => {
  expect(() => selectedPhoto(undefined)).toThrow('valid local photograph');
  expect(() => selectedPhoto({ ...asset, uri: 'https://example.com/a.jpg' })).toThrow('valid local');
  expect(() => selectedPhoto({ ...asset, mimeType: 'image/gif' })).toThrow('format');
  expect(() => selectedPhoto({ ...asset, fileSize: 9 * 1024 * 1024 })).toThrow('8 MB');
});
