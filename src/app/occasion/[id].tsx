import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { notify } from '@/components/notify';
import { Screen } from '@/components/screen';
import { SettingsButton } from '@/components/settings';
import { Shopping } from '@/components/shopping';
import { isOccasionId, occasions, type OccasionId } from '@/data/sample-closet';
import { useReducedMotionPreference } from '@/hooks/use-reduced-motion-preference';
import { generateOutfits, replacementsFor } from '@/outfits/engine';
import { useAppTheme, useProfile } from '@/profile/profile';
import { createId, useWardrobe, type ClothingItem, type Outfit } from '@/wardrobe/store';

export default function OccasionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useAppTheme();
  const occasion = id && isOccasionId(id) ? id : null;
  return (
    <Screen>
      <Link href="/" dismissTo style={[styles.back, { color: theme.accent }]}>Back to Home</Link>
      <Text style={[styles.title, { color: theme.ink }]}>{occasion ? occasions[occasion].title : 'Occasion not found'}</Text>
      {occasion === 'shopping' ? <Shopping /> : occasion ? <OutfitSuggestions occasion={occasion} /> : null}
    </Screen>
  );
}

function OutfitSuggestions({ occasion }: { occasion: OccasionId }) {
  const theme = useAppTheme();
  const { profile } = useProfile();
  const { items, outfits, wears, saveOutfit, wearOutfit } = useWardrobe();
  const reducedMotion = useReducedMotionPreference();
  const pages = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width } = useWindowDimensions();
  const [pageWidth, setPageWidth] = useState(width - 32);
  const [index, setIndex] = useState(0);
  const [customized, setCustomized] = useState<Record<number, ClothingItem[]>>({});
  const [choosingLaundry, setChoosingLaundry] = useState(false);
  const [laundryIds, setLaundryIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const generated = useMemo(() => generateOutfits(items, occasion, { styles: profile.styles, colors: profile.colors }, wears),
    [items, occasion, profile.colors, profile.styles, wears]);
  const generationKey = JSON.stringify([
    occasion, profile.styles, profile.colors,
    items.map(({ id, status, category, name, subcategory, style, compatibility, primaryColor, pattern }) =>
      [id, status, category, name, subcategory, style, compatibility, primaryColor, pattern]),
    wears.map(({ id, itemIds }) => [id, itemIds]),
  ]);

  useEffect(() => {
    setIndex(0);
    setCustomized({});
    setChoosingLaundry(false);
    setLaundryIds([]);
    pages.current?.scrollTo({ x: 0, animated: false });
  }, [generationKey]);

  function lookForPage(page: number) {
    const selected = customized[page];
    if (!selected) return generated[page];
    const refreshed = selected.map((piece) => items.find((item) => item.id === piece.id && item.status === 'closet'));
    return refreshed.every((item) => item !== undefined) ? refreshed : generated[page];
  }

  const current = lookForPage(index);
  const currentIds = current?.map((item) => item.id) ?? [];
  const isFavorite = outfits.some((outfit) => outfit.favorite && [...outfit.itemIds].sort().join('|') === [...currentIds].sort().join('|'));

  function replace(page: number, item: ClothingItem) {
    const look = lookForPage(page);
    if (!look) return;
    const candidates = replacementsFor(item, items, look);
    if (!candidates.length) {
      notify('No replacement available', 'Add another available item in this category to swap it in.');
      return;
    }
    setCustomized((previous) => ({ ...previous, [page]: look.map((piece) => piece.id === item.id ? candidates[0] : piece) }));
  }

  function goToPage(page: number) {
    if (page < 0 || page >= generated.length) return;
    pages.current?.scrollTo({ x: page * pageWidth, animated: reducedMotion === false });
    setIndex(page);
    setChoosingLaundry(false);
    setLaundryIds([]);
  }

  function outfitForCurrent(): Outfit | null {
    if (!current?.length) return null;
    return { id: createId(), occasion, itemIds: current.map((item) => item.id), favorite: false, createdAt: new Date().toISOString() };
  }

  async function favorite() {
    const outfit = outfitForCurrent();
    if (!outfit || busy || isFavorite) return;
    setBusy(true);
    try {
      await saveOutfit({ ...outfit, favorite: true });
      notify('Saved', 'This outfit is in your favourites.');
    } catch (error) {
      console.error('Unable to save outfit:', error);
      notify('Unable to save outfit', 'Please try again.');
    } finally { setBusy(false); }
  }

  async function wear() {
    const outfit = outfitForCurrent();
    if (!outfit || busy) return;
    setBusy(true);
    try {
      await wearOutfit(outfit, laundryIds);
      setChoosingLaundry(false);
      setLaundryIds([]);
      notify('Outfit recorded', 'Your wear history and laundry have been updated.');
    } catch (error) {
      console.error('Unable to record outfit:', error);
      notify('Unable to record outfit', 'Check that all items are still in your closet and try again.');
    } finally { setBusy(false); }
  }

  if (!generated.length) {
    return <Text style={[styles.body, { color: theme.ink }]}>Add at least one top and one bottom to your closet to create outfits. Laundry and archived items are excluded.</Text>;
  }

  return (
    <View onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}>
      <Text style={[styles.body, { color: theme.mute }]}>Swipe for more looks. Your own photos are shown unchanged.</Text>
      <ScrollView ref={pages} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16} onScroll={(event) => {
        if (pageWidth <= 0) return;
        const page = Math.max(0, Math.min(generated.length - 1, Math.round(event.nativeEvent.contentOffset.x / pageWidth)));
        if (page !== index) {
          setIndex(page);
          setChoosingLaundry(false);
          setLaundryIds([]);
        }
      }}>
        {generated.map((original, page) => {
          const look = lookForPage(page) ?? original;
          return (
            <View key={page} style={{ width: pageWidth }}>
              <View accessibilityRole="image" accessibilityLabel={`Outfit: ${look.map((item) => item.name).join(', ')}`}
                style={[styles.flatLay, { backgroundColor: theme.flatLay, borderColor: theme.line }]}>
                {look.map((item) => item.imageUri
                  ? <Image key={item.id} source={{ uri: item.imageUri }} style={styles.photo} resizeMode="contain" />
                  : <View key={item.id} style={[styles.photo, styles.noPhoto]}><Text style={{ color: theme.mute }}>{item.name} · No photo</Text></View>)}
              </View>
              <Text style={[styles.lookTitle, { color: theme.ink }]}>Look {page + 1} of {generated.length}</Text>
              {look.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <Text style={[styles.itemName, { color: theme.ink }]}>{item.name}</Text>
                  <SettingsButton label={`Replace ${item.name}`} onPress={() => replace(page, item)} />
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.row}>
        {index > 0 && <SettingsButton label="Previous look" onPress={() => goToPage(index - 1)} />}
        {index < generated.length - 1 && <SettingsButton label="Next look" onPress={() => goToPage(index + 1)} />}
      </View>
      <View style={styles.row}>
        <SettingsButton label={isFavorite ? 'Saved favourite' : 'Save favourite'} onPress={() => void favorite()} />
        <SettingsButton label="Wear This Outfit" onPress={() => { setChoosingLaundry(true); setLaundryIds([]); }} />
      </View>
      {choosingLaundry && current && (
        <View style={[styles.wearBox, { borderColor: theme.line, backgroundColor: theme.card }]}>
          <Text style={[styles.lookTitle, { color: theme.ink }]}>Choose items to add to laundry</Text>
          <Text style={[styles.body, { color: theme.mute }]}>Unselected items stay in your closet.</Text>
          {current.map((item) => {
            const checked = laundryIds.includes(item.id);
            return (
              <Pressable key={item.id} accessibilityRole="checkbox" accessibilityState={{ checked }} aria-checked={checked}
                onPress={() => setLaundryIds((ids) => checked ? ids.filter((id) => id !== item.id) : [...ids, item.id])}
                style={styles.itemRow}>
                <Text style={[styles.itemName, { color: theme.ink }]}>{item.name}</Text>
                <Text style={{ color: theme.accent }}>{checked ? 'Add to Laundry' : 'Stay in Closet'}</Text>
              </Pressable>
            );
          })}
          <View style={styles.row}>
            <SettingsButton label="Record wear" onPress={() => void wear()} />
            <SettingsButton label="Cancel" onPress={() => setChoosingLaundry(false)} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: 'Jost_500Medium', fontSize: 15, marginBottom: 14 },
  title: { fontFamily: 'BodoniModa_600SemiBold', fontSize: 28 },
  body: { fontFamily: 'Jost_400Regular', fontSize: 14, marginTop: 10 },
  flatLay: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderRadius: 4, marginTop: 14, padding: 8, minHeight: 230 },
  photo: { width: '50%', height: 135 },
  noPhoto: { alignItems: 'center', justifyContent: 'center', padding: 8 },
  lookTitle: { fontFamily: 'Jost_600SemiBold', fontSize: 15, marginTop: 8 },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 8 },
  itemName: { flex: 1, fontFamily: 'Jost_400Regular', fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  wearBox: { borderWidth: 1, borderRadius: 4, padding: 12, marginTop: 16 },
});
