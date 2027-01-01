import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { ClothingPhoto } from '@/components/clothing-photo';
import { Screen } from '@/components/screen';
import { SettingsButton, SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { ClothingForm } from '@/wardrobe/form';
import { useWardrobe } from '@/wardrobe/store';

export default function ClothingDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useAppTheme();
  const { items, loading, error, setStatus, deleteItem } = useWardrobe();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const item = items.find((entry) => entry.id === id);
  async function archive() {
    if (!item || busy) return;
    setBusy(true); setActionError('');
    try { await setStatus(item.id, item.status === 'archived' ? 'closet' : 'archived'); }
    catch (e) { setActionError(e instanceof Error ? e.message : 'Unable to update this item.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!item || busy) return;
    setBusy(true); setActionError('');
    try {
      await deleteItem(item.id);
      router.replace('/wardrobe');
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Unable to delete this item.');
    } finally { setBusy(false); }
  }
  return <Screen>
    <SettingsButton label="Back" onPress={() => router.back()} />
    <View style={styles.content}>
      {loading ? <Text style={{ color: theme.ink }}>Loading clothing…</Text> : error ? <Text accessibilityRole="alert" style={{ color: theme.accent }}>Could not load wardrobe: {error}</Text> : !item ? <Text style={{ color: theme.ink }}>Clothing not found.</Text> : <>
        <SettingsTitle>{editing ? 'Edit clothing' : item.name}</SettingsTitle>
        {editing ? <><ClothingForm initial={item} onSaved={() => setEditing(false)} /><SettingsButton label="Cancel" onPress={() => setEditing(false)} /></> : <>
          <ClothingPhoto uri={item.imageUri} label={`${item.name} photo`} style={styles.image} />
          {item.needsReview && <Text style={{ color: theme.accent }}>Details needed — edit this item when ready.</Text>}
          {([['Brand', item.brand], ['Category', item.category], ['Type', item.subcategory], ['Primary color', item.primaryColor], ['Secondary color', item.secondaryColor], ['Pattern', item.pattern], ['Size', item.size], ['Fit', item.fit], ['Purchase date', item.purchaseDate], ['Purchase price', item.purchasePrice], ['Availability', item.status], ['Style', item.style], ['Styling and compatibility', item.compatibility]] as const).filter(([, value]) => value).map(([label, value]) => <View key={label} style={[styles.detail, { borderColor: theme.line }]}><Text style={[styles.label, { color: theme.mute }]}>{label}</Text><Text style={[styles.value, { color: theme.ink }]}>{value}</Text></View>)}
          <View style={styles.row}><SettingsButton label="Edit" onPress={() => setEditing(true)} /><SettingsButton label={busy ? 'Updating…' : item.status === 'archived' ? 'Return to closet' : 'Archive'} onPress={() => void archive()} />{Platform.OS === 'web' && <SettingsButton label="Delete" onPress={() => setConfirmDelete(true)} />}</View>
          {confirmDelete && <>
            <Text style={{ color: theme.ink }}>Delete this clothing item? This cannot be undone. Saved outfits and wear history will show the item as unavailable.</Text>
            <View style={styles.row}><SettingsButton label={busy ? 'Deleting…' : 'Confirm delete'} onPress={() => void remove()} /><SettingsButton label="Cancel deletion" onPress={() => setConfirmDelete(false)} /></View>
          </>}
          {!!actionError && <Text accessibilityRole="alert" style={{ color: theme.accent }}>{actionError}</Text>}
        </>}
      </>}
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  content: { gap: 12, marginTop: 16 }, image: { width: '100%', aspectRatio: 1, borderRadius: 4 }, detail: { borderBottomWidth: 1, paddingBottom: 8 },
  label: { fontFamily: 'Jost_400Regular', fontSize: 12 }, value: { fontFamily: 'Jost_400Regular', fontSize: 15 }, row: { flexDirection: 'row', gap: 8 },
});
