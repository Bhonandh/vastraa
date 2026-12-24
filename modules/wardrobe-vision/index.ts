import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import { matchBrand, matchCategory, type Label } from './matching';

export type ClothingAnalysis = {
  cutoutUri: string | null;
  primaryColor: string | null;
  category: string | null;
  brand: string | null;
  warnings: string[];
};

type NativeResult = {
  cutoutUri: string | null;
  primaryColor: string | null;
  labels: Label[];
  text: string[];
  warnings: string[];
};

type NativeVision = { analyzeAsync(uri: string): Promise<NativeResult> };

function unavailable(warning: string): ClothingAnalysis {
  return { cutoutUri: null, primaryColor: null, category: null, brand: null, warnings: [warning] };
}

export async function analyzeClothingAsync(uri: string): Promise<ClothingAnalysis> {
  if (Platform.OS === 'web') return unavailable('On-device photo analysis is not available on web.');
  try {
    const native = requireOptionalNativeModule<NativeVision>('WardrobeVision');
    if (!native) return unavailable('WardrobeVision is unavailable. Use a native development build; Expo Go does not include this module.');
    const result = await native.analyzeAsync(uri);
    return {
      cutoutUri: result.cutoutUri,
      primaryColor: result.primaryColor,
      category: matchCategory(result.labels),
      brand: matchBrand(result.text),
      warnings: result.warnings,
    };
  } catch (error) {
    console.error('On-device photo analysis failed:', error);
    return unavailable(`Photo analysis failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
