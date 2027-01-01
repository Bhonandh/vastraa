import { useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SettingsButton, SettingsChips, SettingsHeading, SettingsInput, SettingsTitle } from '@/components/settings';
import { colorOptions, styleOptions, useAppTheme, useProfile } from '@/profile/profile';

export default function ProfileScreen() {
  const { profile, updateProfile, replayOpening } = useProfile();
  const theme = useAppTheme();
  const router = useRouter();

  function toggle(field: 'styles' | 'colors', option: string) {
    const values = profile[field];
    updateProfile({ [field]: values.includes(option) ? values.filter((value) => value !== option) : [...values, option] });
  }

  return (
    <Screen>
      <SettingsTitle>Profile</SettingsTitle>
      <SettingsHeading>You</SettingsHeading>
      <SettingsInput label="Username" value={profile.name} maxLength={24} onChangeText={(name) => updateProfile({ name })} />
      <SettingsHeading>Theme</SettingsHeading>
      <SettingsChips single options={['system', 'light', 'dark']} selected={[profile.theme]}
        onSelect={(value) => updateProfile({ theme: value })} />
      <SettingsHeading>Preferred styles</SettingsHeading>
      <SettingsChips options={styleOptions} selected={profile.styles} onSelect={(value) => toggle('styles', value)} />
      <SettingsHeading>Preferred colours</SettingsHeading>
      <SettingsChips options={colorOptions} selected={profile.colors} onSelect={(value) => toggle('colors', value)} />
      <SettingsHeading>Favourite brands</SettingsHeading>
      <SettingsInput label="Favourite brands" placeholder="Separate with commas" value={profile.brands} onChangeText={(brands) => updateProfile({ brands })} />
      <SettingsHeading>More</SettingsHeading>
      <View style={styles.row}>
        <SettingsButton label="Size guide" onPress={() => router.push('/size-guide')} />
        <SettingsButton label="Wardrobe insights" onPress={() => router.push('/analytics')} />
        <SettingsButton label="Outfits & history" onPress={() => router.push('/outfits')} />
        <SettingsButton label="Fashion tips" onPress={() => router.push('/tips')} />
        <SettingsButton label="Replay opening" onPress={replayOpening} />
      </View>
      <Text style={[styles.caption, { color: theme.mute }]}>{Platform.OS === 'web'
        ? 'Saved only in this browser. Data is not synced across devices and can be removed if browser storage is cleared.'
        : 'Saved only on this device. Account and privacy settings come with sign-in.'}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 14 },
});
