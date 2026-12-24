import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SettingsHeading, SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { useWardrobe } from '@/wardrobe/store';
import { wardrobeGaps, wearCounts } from '@/wardrobe-insights';

export default function AnalyticsScreen() {
  const theme = useAppTheme();
  const { items, wears } = useWardrobe();
  const owned = items.filter((item) => item.status !== 'archived');
  const group = (values: string[]) => Object.entries(values.reduce<Record<string, number>>((counts, value) => {
    const key = value.trim() || 'Unspecified';
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {})).sort((a, b) => b[1] - a[1]);
  const worn = wearCounts(items, wears);
  const sections = [
    { title: 'By category', values: group(owned.map((item) => item.category)) },
    { title: 'By colour', values: group(owned.map((item) => item.primaryColor)) },
    { title: 'By style', values: group(owned.map((item) => item.style)) },
  ];

  return (
    <Screen>
      <Link href="/profile" dismissTo style={[styles.back, { color: theme.accent }]}>Back to Profile</Link>
      <SettingsTitle>Wardrobe insights</SettingsTitle>
      <Text style={[styles.body, { color: theme.ink }]}>{owned.length} items · {owned.filter((item) => item.status === 'laundry').length} in laundry</Text>
      {sections.map((section) => (
        <View key={section.title}>
          <SettingsHeading>{section.title}</SettingsHeading>
          {!section.values.length && <Text style={{ color: theme.mute }}>No clothes yet.</Text>}
          {section.values.map(([label, count]) => (
            <View key={label} style={styles.chartRow}>
              <Text style={[styles.label, { color: theme.ink }]}>{label}</Text>
              <View style={[styles.track, { backgroundColor: theme.line }]}>
                <View style={{ width: `${(count / Math.max(owned.length, 1)) * 100}%`, backgroundColor: theme.accent, height: 8 }} />
              </View>
              <Text style={{ color: theme.ink }}>{count}</Text>
            </View>
          ))}
        </View>
      ))}
      <SettingsHeading>Wear frequency</SettingsHeading>
      {!worn.length && <Text style={{ color: theme.mute }}>No clothes yet.</Text>}
      {worn.map(({ item, count }) => <Text key={item.id} style={[styles.body, { color: theme.ink }]}>{item.name}: {count} {count === 1 ? 'wear' : 'wears'}</Text>)}
      <SettingsHeading>Potential gaps</SettingsHeading>
      {wardrobeGaps(items).map((gap) => <Text key={gap} style={[styles.body, { color: theme.ink }]}>• {gap}</Text>)}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: 'Jost_500Medium', fontSize: 15, marginBottom: 14 },
  body: { fontFamily: 'Jost_400Regular', fontSize: 14, marginTop: 6 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  label: { fontFamily: 'Jost_400Regular', width: 110 },
  track: { flex: 1, height: 8 },
});
