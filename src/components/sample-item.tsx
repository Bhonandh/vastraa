import { StyleSheet, Text, View } from 'react-native';
import { ItemArt } from '@/components/flat-lay';
import { sampleCloset, type SampleItemId } from '@/data/sample-closet';
import { useAppTheme } from '@/profile/profile';

export function SampleItemCard({ id }: { id: SampleItemId }) {
  const theme = useAppTheme();
  const item = sampleCloset[id];
  return (
    <View style={[styles.tile, { backgroundColor: theme.card, borderColor: theme.line }]}>
      <View style={[styles.art, { backgroundColor: theme.flatLay }]}><ItemArt id={id} /></View>
      <View style={styles.text}>
        <Text style={[styles.name, { color: theme.ink }]}>{item.name}</Text>
        <Text style={[styles.subtitle, { color: theme.mute }]}>{item.category} · sample</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: 1, borderRadius: 4, overflow: 'hidden', height: '100%' },
  art: { width: '100%', aspectRatio: 1 },
  text: { paddingHorizontal: 11, paddingVertical: 9 },
  name: { fontFamily: 'Jost_400Regular', fontSize: 15, lineHeight: 21 },
  subtitle: { fontFamily: 'Jost_400Regular', fontSize: 12, lineHeight: 17 },
});
