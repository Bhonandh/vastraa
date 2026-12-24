import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';

import { OutfitArt } from '@/components/flat-lay';
import { Garment } from '@/components/garment';
import { Screen } from '@/components/screen';
import { isOccasionId, occasions, sampleCloset, type SampleItemId } from '@/data/sample-closet';
import { useAppTheme } from '@/profile/profile';

function randomLooks(): SampleItemId[][] {
  const pool = [...occasions.casual.looks, ...occasions.business.looks, ...occasions.formal.looks, ...occasions.night.looks];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export default function OccasionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const [random] = useState(randomLooks);
  const [index, setIndex] = useState(0);
  const occasion = id && isOccasionId(id) ? occasions[id] : null;
  const looks: SampleItemId[][] = id === 'random' ? random : occasion?.looks ?? [];
  const look = looks[index];

  function openSearch(url: string) {
    Linking.openURL(url).catch(() => Alert.alert('Unable to open the store', 'Please try again.'));
  }

  return (
    <Screen>
      <Link href="/" dismissTo style={[styles.back, { color: theme.accent }]}>Back to Home</Link>
      <Text style={[styles.title, { color: theme.ink }]}>{occasion?.title ?? 'Occasion not found'}</Text>
      {id === 'shopping' ? (
        <>
          <Text style={[styles.body, { color: theme.ink }]}>Your sample closet has blue, white and beige shorts, but no black pair.</Text>
          <View style={styles.shoppingArt} accessibilityRole="image" accessibilityLabel="Black shorts, suggested sample">
            <Svg width="100%" height="100%" viewBox="0 0 120 120"><Garment shape="shorts" color={sampleCloset.bt.color} x={10} y={10} /></Svg>
          </View>
          <Text style={[styles.body, { color: theme.ink }]}>Search for similar pieces:</Text>
          <View style={styles.row}>
            {[
              ['Amazon', 'https://www.amazon.in/s?k=men%20black%20shorts'],
              ['Myntra', 'https://www.myntra.com/men-black-shorts'],
              ['AJIO', 'https://www.ajio.com/search/?text=men%20black%20shorts'],
            ].map(([label, url]) => (
              <Pressable key={label} accessibilityRole="link" onPress={() => openSearch(url)} style={[styles.button, { borderColor: theme.line, backgroundColor: theme.card }]}>
                <Text style={[styles.buttonText, { color: theme.ink }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.caption, { color: theme.mute }]}>These open store searches. They are not verified matches.</Text>
        </>
      ) : look ? (
        <>
          <View accessibilityRole="image" accessibilityLabel={`Sample outfit: ${look.map((item) => sampleCloset[item].name).join(', ')}`} style={[styles.art, { backgroundColor: theme.flatLay, borderColor: theme.line }]}>
            <OutfitArt items={look} />
          </View>
          <Text style={[styles.lookTitle, { color: theme.ink }]}>Look {index + 1} of {looks.length}</Text>
          <Text style={[styles.caption, { color: theme.mute }]}>{look.map((item) => sampleCloset[item].name).join(' · ')}</Text>
          <View style={[styles.row, styles.between]}>
            <Pressable disabled={index === 0} accessibilityRole="button" accessibilityState={{ disabled: index === 0 }} onPress={() => setIndex(index - 1)} style={[styles.button, { borderColor: theme.line, backgroundColor: theme.card, opacity: index === 0 ? 0.5 : 1 }]}>
              <Text style={[styles.buttonText, { color: theme.ink }]}>Previous</Text>
            </Pressable>
            <Pressable disabled={index === looks.length - 1} accessibilityRole="button" accessibilityState={{ disabled: index === looks.length - 1 }} onPress={() => setIndex(index + 1)} style={[styles.button, { borderColor: theme.line, backgroundColor: theme.card, opacity: index === looks.length - 1 ? 0.5 : 1 }]}>
              <Text style={[styles.buttonText, { color: theme.ink }]}>Next</Text>
            </Pressable>
          </View>
          <Text style={[styles.note, { borderColor: theme.bronze, color: theme.ink }]}>Sample outfits drawn for this prototype. Matching, swapping pieces and &quot;Wear This Outfit&quot; arrive in Phase 3 with your own clothes.</Text>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: 'Jost_500Medium', fontSize: 15, marginBottom: 14 },
  title: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 28 },
  body: { fontFamily: 'Jost_400Regular', fontSize: 15, marginTop: 14 },
  art: { width: '100%', aspectRatio: 260 / 248, borderWidth: 1, borderRadius: 4, marginTop: 14 },
  shoppingArt: { width: '55%', aspectRatio: 1, alignSelf: 'center', marginVertical: 14 },
  lookTitle: { fontFamily: 'Jost_600SemiBold', fontSize: 15, marginTop: 8 },
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  between: { justifyContent: 'space-between' },
  button: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 14, paddingVertical: 8 },
  buttonText: { fontFamily: 'Jost_400Regular', fontSize: 15 },
  note: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 4, paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 14 },
});
