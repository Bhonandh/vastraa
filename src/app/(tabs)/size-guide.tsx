import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SettingsButton, SettingsChips, SettingsHeading, SettingsInput, SettingsTitle } from '@/components/settings';
import { fitOptions, measurementNames, useAppTheme, useProfile } from '@/profile/profile';

export default function SizeGuideScreen() {
  const { profile, updateProfile } = useProfile();
  const theme = useAppTheme();
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.back}><SettingsButton label="Back" onPress={() => router.navigate('/profile')} /></View>
      <SettingsTitle>Size guide</SettingsTitle>
      <Text style={[styles.caption, { color: theme.mute }]}>Body measurements in centimetres. Sizing differs between brands, so treat advice as a guide.</Text>
      <View style={styles.grid}>
        {measurementNames.map((name) => (
          <View key={name} style={styles.column}>
            <SettingsInput label={name} keyboardType="decimal-pad" value={profile.sizes[name] ?? ''} onChangeText={(value) => {
              if (/^\d*([.,]\d*)?$/.test(value)) updateProfile({ sizes: { ...profile.sizes, [name]: value } });
            }} />
          </View>
        ))}
      </View>
      <SettingsHeading>Preferred fit</SettingsHeading>
      <SettingsChips single options={fitOptions} selected={[profile.fit]} onSelect={(fit) => updateProfile({ fit })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginBottom: 14 },
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginTop: 12, rowGap: 12 },
  column: { width: '50%', paddingHorizontal: 6 },
});
