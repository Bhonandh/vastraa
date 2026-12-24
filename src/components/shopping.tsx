import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { notify } from '@/components/notify';
import { SettingsButton, SettingsHeading, SettingsInput } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { createId, useWardrobe } from '@/wardrobe/store';
import { wardrobeGaps } from '@/wardrobe-insights';

export function Shopping() {
  const theme = useAppTheme();
  const router = useRouter();
  const { items, wishlist, saveWishlist } = useWardrobe();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  async function addWish(value: string) {
    const trimmed = value.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    try {
      await saveWishlist({ id: createId(), name: trimmed, purchased: false });
      setName('');
    } catch (error) {
      console.error('Unable to save wishlist item:', error);
      notify('Unable to save', 'Please try again.');
    } finally { setBusy(false); }
  }

  async function purchased(id: string, value: string) {
    if (busy) return;
    setBusy(true);
    try {
      await saveWishlist({ id, name: value, purchased: true });
      router.push({ pathname: '/add', params: { wishlistName: value } });
    } catch (error) {
      console.error('Unable to update wishlist:', error);
      notify('Unable to update wishlist', 'Please try again.');
    } finally { setBusy(false); }
  }

  function search(store: 'Amazon' | 'Myntra' | 'AJIO', value: string) {
    const query = encodeURIComponent(value);
    const url = store === 'Amazon' ? `https://www.amazon.in/s?k=${query}` : store === 'Myntra'
      ? `https://www.myntra.com/${encodeURIComponent(value.trim().replace(/\s+/g, '-'))}` : `https://www.ajio.com/search/?text=${query}`;
    void Linking.openURL(url).catch((error: unknown) => {
      console.error('Unable to open store search:', error);
      notify('Unable to open the store', 'Please try again.');
    });
  }

  return (
    <>
      <Text style={[styles.body, { color: theme.ink }]}>Ideas based on gaps in your wardrobe. Store links are searches, not verified matches.</Text>
      <SettingsHeading>Potential gaps</SettingsHeading>
      {wardrobeGaps(items).map((gap) => (
        <View key={gap} style={[styles.box, { borderColor: theme.line, backgroundColor: theme.card }]}>
          <Text style={[styles.name, { color: theme.ink }]}>{gap}</Text>
          <View style={styles.row}>
            {(['Amazon', 'Myntra', 'AJIO'] as const).map((store) => <SettingsButton key={store} label={store} onPress={() => search(store, gap)} />)}
            <SettingsButton label="Add to wishlist" onPress={() => void addWish(gap)} />
          </View>
        </View>
      ))}
      <SettingsHeading>Wishlist</SettingsHeading>
      <SettingsInput label="Wishlist item" value={name} onChangeText={setName} placeholder="What are you looking for?" />
      <View style={styles.row}><SettingsButton label="Add to wishlist" onPress={() => void addWish(name)} /></View>
      {wishlist.length === 0 && <Text style={[styles.body, { color: theme.mute }]}>Your wishlist is empty.</Text>}
      {wishlist.map((wish) => (
        <View key={wish.id} style={[styles.box, { borderColor: theme.line, backgroundColor: theme.card }]}>
          <Text style={[styles.name, { color: theme.ink }]}>{wish.name}{wish.purchased ? ' · Purchased' : ''}</Text>
          <View style={styles.row}>
            <SettingsButton label="Search Amazon" onPress={() => search('Amazon', wish.name)} />
            <Pressable accessibilityRole="button" onPress={() => void purchased(wish.id, wish.name)} style={[styles.button, { borderColor: theme.line }]}>
              <Text style={{ color: theme.ink }}>{wish.purchased ? 'Add to wardrobe' : 'Mark purchased & add'}</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: 'Jost_400Regular', fontSize: 14, marginTop: 10 },
  name: { fontFamily: 'Jost_600SemiBold', fontSize: 15 },
  box: { borderWidth: 1, borderRadius: 4, padding: 12, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  button: { borderWidth: 1, borderRadius: 3, paddingHorizontal: 14, paddingVertical: 8 },
});
