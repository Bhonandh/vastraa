import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '@/components/screen';
import { SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { ClothingForm } from '@/wardrobe/form';
import { useWardrobe } from '@/wardrobe/store';

export default function AddScreen() {
  const theme = useAppTheme();
  const { wishlistName } = useLocalSearchParams<{ wishlistName?: string }>();
  const { loading, error } = useWardrobe();
  const [saved, setSaved] = useState(false);
  return <Screen>
    <SettingsTitle>Add clothing</SettingsTitle>
    {loading ? <Text style={{ color: theme.ink }}>Loading wardrobe…</Text> : error ? <Text accessibilityRole="alert" style={{ color: theme.accent }}>Could not load wardrobe: {error}</Text> : <ClothingForm wishlistName={wishlistName} onSaved={() => setSaved(true)} />}
    {saved && <Text accessibilityLiveRegion="polite" style={{ color: theme.ink, marginTop: 10 }}>Clothing saved to your wardrobe.</Text>}
  </Screen>;
}
