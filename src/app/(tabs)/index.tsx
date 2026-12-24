import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { OccasionCard } from '@/components/occasion-card';
import { SampleItemCard } from '@/components/sample-item';
import { Screen } from '@/components/screen';
import { occasions, searchSampleCloset, type OccasionId } from '@/data/sample-closet';
import { useAppTheme, useProfile } from '@/profile/profile';

export default function HomeScreen() {
  const theme = useAppTheme();
  const { profile } = useProfile();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const results = searching ? searchSampleCloset(query) : [];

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
        accessibilityLabel="Search your sample closet"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setQuery}
        placeholder="Search your closet"
        placeholderTextColor={theme.mute}
        returnKeyType="search"
        style={[styles.search, { backgroundColor: theme.card, borderColor: theme.line, color: theme.ink }]}
        value={query}
      />
      {searching && <Text style={[styles.sampleLabel, { color: theme.mute }]}>Sample closet results</Text>}
      {searching && results.length === 0 ? (
        <Text style={[styles.empty, { color: theme.mute }]}>Nothing in the sample closet matches. Try &quot;blue&quot; or &quot;shoes&quot;.</Text>
      ) : (
        <View style={styles.grid}>
          {searching ? results.map((id) => (
              <View key={id} style={styles.column}>
                <SampleItemCard id={id} />
              </View>
          )) : (Object.keys(occasions) as OccasionId[]).map((id) => (
              <View key={id} style={styles.column}>
                <OccasionCard id={id} />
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
});
