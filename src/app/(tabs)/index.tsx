import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { OccasionCard } from '@/components/occasion-card';
import { Screen } from '@/components/screen';
import { occasions, type OccasionId } from '@/data/sample-closet';
import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';
import { useAppTheme, useProfile } from '@/profile/profile';
import { useWardrobe } from '@/wardrobe/store';

export default function HomeScreen() {
  const theme = useAppTheme();
  const { profile } = useProfile();
  const { items } = useWardrobe();
  const reducedMotion = useReducedMotionPreference();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = searching ? items.filter((item) => item.status !== 'archived' && words.every((word) =>
    `${item.name} ${item.brand} ${item.category} ${item.subcategory} ${item.primaryColor} ${item.secondaryColor} ${item.pattern} ${item.size}`.toLowerCase().includes(word))) : [];

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.brand, { color: theme.ink }]}>VASTRAA</Text>
        <View style={styles.shortcuts}>
          <Link href="/size-guide" asChild>
            <Pressable accessibilityRole="button" style={StyleSheet.flatten([styles.chip, { borderColor: theme.line, backgroundColor: theme.card }])}>
              <Text style={[styles.chipText, { color: theme.ink }]}>Size guide</Text>
            </Pressable>
          </Link>
          <Link href="/profile" asChild>
            <Pressable accessibilityRole="button" accessibilityLabel={`Profile, username ${profile.name.trim() || 'friend'}`} style={StyleSheet.flatten([styles.chip, { borderColor: theme.line, backgroundColor: theme.card }])}>
              <Text style={[styles.chipText, { color: theme.ink }]}>@{profile.name.trim() || 'friend'}</Text>
            </Pressable>
          </Link>
        </View>
      </View>
      <Text style={[styles.heading, { color: theme.ink }]}>What are you dressing for?</Text>
      <TextInput
        accessibilityLabel="Search your closet"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setQuery}
        placeholder="Search your closet"
        placeholderTextColor={theme.mute}
        returnKeyType="search"
        style={[styles.search, { backgroundColor: theme.card, borderColor: theme.line, color: theme.ink }]}
        value={query}
      />
      {searching && <Text style={[styles.sampleLabel, { color: theme.mute }]}>Your closet results</Text>}
      {searching && results.length === 0 ? (
        <Text style={[styles.empty, { color: theme.mute }]}>No wardrobe items match your search.</Text>
      ) : (
        <View style={styles.grid}>
          {searching ? results.map((item) => (
              <View key={item.id} style={styles.column}>
                <Link href={{ pathname: '/clothing/[id]', params: { id: item.id } }} asChild>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, ${item.status}`}
                    style={StyleSheet.flatten([styles.result, { backgroundColor: theme.card, borderColor: theme.line }])}>
                    {item.imageUri
                      ? <Image source={{ uri: item.imageUri }} style={[styles.resultImage, { backgroundColor: theme.flatLay }]} resizeMode="contain" />
                      : <View style={[styles.resultImage, styles.noPhoto, { backgroundColor: theme.flatLay }]}><Text style={{ color: theme.mute }}>No photo</Text></View>}
                    <Text style={[styles.resultName, { color: theme.ink }]}>{item.name}</Text>
                    <Text style={[styles.resultDetail, { color: theme.mute }]}>{item.category}{item.status === 'laundry' ? ' · In laundry' : ''}</Text>
                  </Pressable>
                </Link>
              </View>
          )) : (Object.keys(occasions) as OccasionId[]).map((id, index) => (
              <View key={id} style={styles.column}>
                <OccasionCard id={id} index={index} animateEntrance={reducedMotion === false} />
              </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  brand: { fontFamily: 'BodoniModa_400Regular', fontSize: 17, letterSpacing: 3 },
  shortcuts: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 5 },
  chipText: { fontFamily: 'Jost_400Regular', fontSize: 13 },
  heading: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 21, lineHeight: 27, marginTop: 22, marginBottom: 10 },
  search: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 12, paddingVertical: 10, fontFamily: 'Jost_400Regular', fontSize: 15 },
  sampleLabel: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 14 },
  empty: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginTop: 14, paddingBottom: 24, rowGap: 12 },
  column: { width: '50%', paddingHorizontal: 6 },
  result: { borderWidth: 1, borderRadius: 4, overflow: 'hidden' },
  resultImage: { width: '100%', aspectRatio: 1 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  resultName: { fontFamily: 'Jost_600SemiBold', fontSize: 14, marginHorizontal: 10, marginTop: 6 },
  resultDetail: { fontFamily: 'Jost_400Regular', fontSize: 12, marginHorizontal: 10, marginBottom: 8 },
});
