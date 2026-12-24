import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SampleItemCard } from '@/components/sample-item';
import { Screen } from '@/components/screen';
import { SettingsChips, SettingsTitle } from '@/components/settings';
import { sampleCloset, type SampleItemId } from '@/data/sample-closet';
import { useAppTheme } from '@/profile/profile';

const ids = Object.keys(sampleCloset) as SampleItemId[];
const categories = ['All', ...new Set(ids.map((id) => sampleCloset[id].category))];

export default function WardrobeScreen() {
  const theme = useAppTheme();
  const [category, setCategory] = useState('All');
  const items = ids.filter((id) => category === 'All' || sampleCloset[id].category === category);
  return (
    <Screen>
      <SettingsTitle>My wardrobe</SettingsTitle>
      <Text style={[styles.caption, { color: theme.mute }]}>{ids.length} sample pieces. Your own photos replace these.</Text>
      <View style={styles.filters}><SettingsChips single options={categories} selected={[category]} onSelect={setCategory} /></View>
      <View style={styles.grid}>
        {items.map((id) => <View key={id} style={styles.column}><SampleItemCard id={id} /></View>)}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 },
  filters: { marginVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, rowGap: 12 },
  column: { width: '50%', paddingHorizontal: 6 },
});
