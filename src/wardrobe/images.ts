import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import { createId } from './store';

export async function pickClothingImage(source: 'camera' | 'gallery'): Promise<ImagePicker.ImagePickerAsset | null> {
  if (Platform.OS !== 'web') {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) throw new Error(`Please allow ${source === 'camera' ? 'camera' : 'photo library'} access in your device settings.`);
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  if (!result.assets?.[0]?.uri) throw new Error('The selected photo could not be read.');
  return result.assets[0];
}

export async function persistClothingImage(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (Platform.OS === 'web') {
    const response = await fetch(asset.uri);
    if (!response.ok) throw new Error('The selected photo could not be read.');
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('Please select a valid image.');
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('The selected photo could not be saved.'));
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('The selected photo could not be saved.'));
      reader.readAsDataURL(blob);
    });
  }
  if (!FileSystem.documentDirectory) throw new Error('Local photo storage is unavailable.');
  const directory = `${FileSystem.documentDirectory}wardrobe/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const extension = ({ 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'image/jpeg': 'jpg' } as Record<string, string>)[asset.mimeType ?? ''] ?? 'jpg';
  const target = `${directory}${createId()}.${extension}`;
  await FileSystem.copyAsync({ from: asset.uri, to: target });
  return target;
}

export async function persistCutoutImage(uri: string): Promise<string> {
  if (Platform.OS === 'web') throw new Error('On-device background removal is not available on the web.');
  if (!FileSystem.documentDirectory) throw new Error('Local photo storage is unavailable.');
  const directory = `${FileSystem.documentDirectory}wardrobe/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const target = `${directory}${createId()}.png`;
  await FileSystem.copyAsync({ from: uri, to: target });
  return target;
}

