import { Link } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SettingsHeading, SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { useWardrobe } from '@/wardrobe/store';

export default function SavedOutfitsScreen() {
  const theme = useAppTheme();
  const { items, outfits, wears } = useWardrobe();
  const favorites = outfits.filter((outfit) => outfit.favorite);
  const names = (ids: string[]) => ids.map((id) => items.find((item) => item.id === id)?.name ?? 'Item unavailable').join(' · ');
  return (
    <Screen>
      <Link href="/profile" dismissTo style={[styles.back, { color: theme.accent }]}>Back to Profile</Link>
      <SettingsTitle>Outfits & history</SettingsTitle>
      <SettingsHeading>Favourites</SettingsHeading>
      {!favorites.length && <Text style={{ color: theme.mute }}>No saved outfits yet.</Text>}
      {favorites.map((outfit) => (
        <View key={outfit.id} style={[styles.box, { borderColor: theme.line, backgroundColor: theme.card }]}>
          <Text style={[styles.text, { color: theme.ink }]}>{outfit.occasion}</Text>
          <View style={styles.photos}>
            {outfit.itemIds.map((id) => {
              const item = items.find((candidate) => candidate.id === id);
              if (!item) return null;
              return item.imageUri
                ? <Image key={id} source={{ uri: item.imageUri }} resizeMode="contain" style={[styles.image, { backgroundColor: theme.flatLay }]} />
                : <View key={id} style={[styles.image, styles.noPhoto, { backgroundColor: theme.flatLay }]}><Text style={{ color: theme.mute }}>No photo</Text></View>;
            })}
          </View>
          <Text style={[styles.text, { color: theme.mute }]}>{names(outfit.itemIds)}</Text>
        </View>
      ))}
      <SettingsHeading>Wear history</SettingsHeading>
      {!wears.length && <Text style={{ color: theme.mute }}>No outfits recorded yet.</Text>}
      {wears.map((wear) => (
        <View key={wear.id} style={[styles.box, { borderColor: theme.line, backgroundColor: theme.card }]}>
          <Text style={[styles.text, { color: theme.ink }]}>{new Date(wear.wornAt).toLocaleDateString()}</Text>
          <Text style={[styles.text, { color: theme.mute }]}>{names(wear.itemIds)}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: 'Jost_500Medium', fontSize: 15, marginBottom: 14 },
  box: { borderWidth: 1, borderRadius: 4, padding: 10, marginBottom: 10 },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 },
  image: { width: 70, height: 70 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: 'Jost_400Regular', fontSize: 14 },
});
