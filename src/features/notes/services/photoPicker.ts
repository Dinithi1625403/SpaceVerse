// Normalize local image selections and coordinate camera permissions and picker launches.
import * as ImagePicker from 'expo-image-picker';
import { PHOTO_BYTE_LIMIT, PhotoPermissionError } from '../notesTypes';

export type SelectedPhoto = { uri: string; extension: 'jpg' | 'png' | 'webp' };
export interface PhotoPicker { pick(source: 'camera' | 'gallery'): Promise<SelectedPhoto | null> }
export function selectedPhoto(asset: ImagePicker.ImagePickerAsset | undefined): SelectedPhoto {
  if (!asset || !/^(file|content):\/\//.test(asset.uri) || (asset.type && asset.type !== 'image')) throw new Error('The picker did not return a valid local photograph. Please choose another image.');
  if (asset.fileSize && asset.fileSize > PHOTO_BYTE_LIMIT) throw new Error('Choose an image smaller than 8 MB.');
  const suffix = (asset.fileName || asset.uri.split('?')[0]).split('.').pop()?.toLowerCase();
  const mime = asset.mimeType?.toLowerCase();
  const extension = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : !mime && (suffix === 'jpg' || suffix === 'jpeg') ? 'jpg' : !mime && (suffix === 'png' || suffix === 'webp') ? suffix : undefined;
  if (!extension) throw new Error('This image format is not supported. Choose a JPG, PNG or WebP photograph.');
  return { uri: asset.uri, extension };
}
let picking = false;
export const photoPicker: PhotoPicker = {
  async pick(source) {
    if (picking) throw new Error('An image picker is already open.');
    picking = true;
    try {
      if (source === 'camera') {
        let permission = await ImagePicker.getCameraPermissionsAsync();
        if (!permission.granted && permission.canAskAgain) permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) throw new PhotoPermissionError(!permission.canAskAgain);
      }
      // System image-only library selection does not need broad gallery permission.
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.75, allowsMultipleSelection: false, base64: false, exif: false, preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible };
      const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      return result.canceled ? null : selectedPhoto(result.assets[0]);
    } finally { picking = false; }
  },
};
