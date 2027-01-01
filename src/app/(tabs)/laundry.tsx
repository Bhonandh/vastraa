import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOutUp } from 'react-native-reanimated';

import { Screen } from '@/components/screen';
import { notify } from '@/components/notify';
import { SettingsButton, SettingsTitle } from '@/components/settings';
import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';
import { useAppTheme } from '@/profile/profile';
import { useWardrobe } from '@/wardrobe/store';

export default function LaundryScreen() {
  const theme = useAppTheme();
  const reducedMotion = useReducedMotionPreference();
  const { items, setStatus } = useWardrobe();
  const laundry = items.filter((item) => item.status === 'laundry');

  async function returnToCloset(id: string) {
    try {
      await setStatus(id, 'closet');
    } catch (error) {
      console.error('Unable to return item to closet:', error);
      notify('Unable to return item', 'Please try again.');
    }
  }

  return (
    <Screen>
      <SettingsTitle>Laundry</SettingsTitle>
      {!laundry.length && <Text style={[styles.body, { color: theme.ink }]}>Nothing waiting to be washed.</Text>}
      {laundry.map((item) => (
        <Animated.View key={item.id} exiting={reducedMotion === false ? FadeOutUp.duration(280) : undefined}
          style={[styles.item, { borderColor: theme.line, backgroundColor: theme.card }]}>
          {item.imageUri
            ? <Image source={{ uri: item.imageUri }} style={[styles.image, { backgroundColor: theme.flatLay }]} resizeMode="contain" />
            : <View style={[styles.image, styles.noPhoto, { backgroundColor: theme.flatLay }]}><Text style={{ color: theme.mute }}>No photo</Text></View>}
          <View style={styles.info}>
            <Text style={[styles.name, { color: theme.ink }]}>{item.name}</Text>
            <Text style={[styles.body, { color: theme.mute }]}>{item.category} · In laundry</Text>
            <Text style={[styles.body, { color: theme.mute }]}>Added {item.laundryAt ? new Date(item.laundryAt).toLocaleDateString() : 'date unavailable'}</Text>
            <View style={styles.action}><SettingsButton label="Return to Closet" onPress={() => void returnToCloset(item.id)} /></View>
          </View>
        </Animated.View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 },
  item: { flexDirection: 'row', borderWidth: 1, borderRadius: 4, padding: 10, gap: 12, marginTop: 12 },
  image: { width: 96, height: 110, borderRadius: 3 },
  noPhoto: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontFamily: 'Jost_600SemiBold', fontSize: 15 },
  action: { alignSelf: 'flex-start', marginTop: 8 },
});
