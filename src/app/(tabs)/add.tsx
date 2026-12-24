import { StyleSheet, Text, View } from 'react-native';
import { ItemArt } from '@/components/flat-lay';
import { Screen } from '@/components/screen';
import { SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';

export default function AddScreen() {
  const theme = useAppTheme();
  return (
    <Screen>
      <SettingsTitle>Add clothing</SettingsTitle>
      <Text style={[styles.body, { color: theme.ink }]}>Photograph a piece laid flat, check the details, save it to your closet.</Text>
      <View style={[styles.tile, { borderColor: theme.line, backgroundColor: theme.card }]}>
        <View style={[styles.art, { backgroundColor: theme.flatLay }]}><ItemArt id="wt" /></View>
        <View style={styles.info}>
          <Text style={[styles.body, { color: theme.ink }]}>Photo upload arrives in Phase 2</Text>
          <Text style={[styles.caption, { color: theme.mute }]}>Automatic recognition and background removal follow in Phase 6. Illustration is a sample.</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 6 },
  tile: { borderWidth: 1, borderRadius: 4, overflow: 'hidden', marginTop: 14 },
  art: { width: '100%', aspectRatio: 1 },
  info: { paddingHorizontal: 11, paddingVertical: 9 },
  caption: { fontFamily: 'Jost_400Regular', fontSize: 12 },
});
