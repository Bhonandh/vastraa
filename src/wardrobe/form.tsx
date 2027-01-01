import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { analyzeClothingAsync } from '../../modules/wardrobe-vision';

import { ClothingPhoto } from '@/components/clothing-photo';
import { SettingsButton, SettingsChips, SettingsInput } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { persistClothingImage, persistCutoutImage, pickClothingImage } from './images';
import { createId, useWardrobe, type ClothingItem } from './store';

type DetailKey = keyof Pick<ClothingItem, 'name' | 'brand' | 'category' | 'subcategory' | 'primaryColor' | 'secondaryColor' | 'pattern' | 'size' | 'fit' | 'purchaseDate' | 'purchasePrice' | 'style' | 'compatibility'>;
const mainFields: { key: DetailKey; label: string; placeholder?: string }[] = [
  { key: 'name', label: 'Product name', placeholder: 'Optional — add later' },
  { key: 'category', label: 'Suggested category', placeholder: 'Not identified — add later' },
  { key: 'primaryColor', label: 'Main color', placeholder: 'Not identified' },
  { key: 'brand', label: 'Brand', placeholder: 'Only if visible on the item' },
];
const moreFields: { key: DetailKey; label: string; placeholder?: string }[] = [
  { key: 'subcategory', label: 'Type / subcategory' }, { key: 'secondaryColor', label: 'Secondary color' },
  { key: 'pattern', label: 'Pattern' }, { key: 'size', label: 'Size' }, { key: 'fit', label: 'Fit' },
  { key: 'purchaseDate', label: 'Purchase date (optional)', placeholder: 'YYYY-MM-DD' }, { key: 'purchasePrice', label: 'Purchase price (optional)' },
  { key: 'style', label: 'Style' }, { key: 'compatibility', label: 'Styling and compatibility' },
];

function blankItem(): ClothingItem {
  return {
    id: createId(), imageUri: '', originalImageUri: null, cutoutImageUri: null, needsReview: true,
    name: '', brand: '', category: '', subcategory: '', primaryColor: '', secondaryColor: '', pattern: '',
    size: '', fit: '', purchaseDate: '', purchasePrice: '', status: 'closet', style: '', compatibility: '', laundryAt: null,
  };
}

function saveable(item: ClothingItem): ClothingItem {
  const name = item.name.trim() || 'Untitled clothing';
  const category = item.category.trim() || 'Uncategorized';
  return { ...item, name, category, needsReview: name === 'Untitled clothing' || category === 'Uncategorized' };
}

export function ClothingForm({ initial, wishlistName, onSaved }: { initial?: ClothingItem; wishlistName?: string; onSaved: () => void }) {
  const theme = useAppTheme();
  const { saveItem } = useWardrobe();
  const [item, setItem] = useState<ClothingItem>(() => initial ?? { ...blankItem(), name: wishlistName ?? '' });
  const itemRef = useRef(item);
  itemRef.current = item;
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const draftBaseline = useRef<ClothingItem | null>(null);
  const request = useRef(0);
  const touched = useRef(new Set<DetailKey>());
  const lastPrefill = useRef(wishlistName);

  useEffect(() => {
    if (!initial && wishlistName && wishlistName !== lastPrefill.current && !touched.current.has('name')) {
      setItem((old) => ({ ...old, name: wishlistName }));
    }
    lastPrefill.current = wishlistName;
  }, [initial, wishlistName]);
  useEffect(() => () => { request.current += 1; }, []);

  async function analyze(uri: string, token: number) {
    setAnalyzing(true);
    setNotice('Analyzing on this device. You can save the photo at any time.');
    try {
      const result = await analyzeClothingAsync(uri);
      if (request.current !== token) return;
      let cutout: string | null = null;
      const warnings = [...result.warnings];
      if (result.cutoutUri) {
        try {
          cutout = await persistCutoutImage(result.cutoutUri);
        } catch (e) {
          console.error('Unable to save the processed photo:', e);
          warnings.push('The processed photo could not be saved. Your original is safe.');
        }
      }
      if (request.current !== token) return;
      setItem((old) => {
        const category = !touched.current.has('category') && result.category ? result.category : old.category;
        const primaryColor = !touched.current.has('primaryColor') && result.primaryColor ? result.primaryColor : old.primaryColor;
        const brand = !touched.current.has('brand') && result.brand ? result.brand : old.brand;
        const name = !touched.current.has('name') && !old.name && category ? [primaryColor, category].filter(Boolean).join(' ') : old.name;
        const next = { ...old, category, primaryColor, brand, name, cutoutImageUri: cutout ?? old.cutoutImageUri, imageUri: cutout ?? old.imageUri };
        itemRef.current = next;
        return next;
      });
      setNotice(warnings.length ? warnings.join(' ') : 'Suggestions are ready. Check and edit them before adding.');
    } catch (e) {
      if (request.current !== token) return;
      console.error('On-device photo analysis failed:', e);
      setNotice('Analysis could not finish. Your original is safe; you can add details now or later.');
    } finally {
      if (request.current === token) setAnalyzing(false);
    }
  }

  async function pick(source: 'camera' | 'gallery') {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const selected = await pickClothingImage(source);
      if (!selected) return;
      const uri = await persistClothingImage(selected);
      const token = ++request.current;
      const current = itemRef.current;
      const next = {
        ...current, imageUri: uri, originalImageUri: uri, cutoutImageUri: null,
        category: touched.current.has('category') ? current.category : '',
        primaryColor: touched.current.has('primaryColor') ? current.primaryColor : '',
        brand: touched.current.has('brand') ? current.brand : '',
        name: touched.current.has('name') || wishlistName ? current.name : '',
      };
      itemRef.current = next;
      setItem(next);
      if (!initial) {
        const draft = saveable(next);
        await saveItem(draft, draftBaseline.current ?? undefined);
        draftBaseline.current = draft;
        if (request.current !== token) return;
        setDraftSaved(true);
      }
      if (Platform.OS !== 'web') void analyze(uri, token);
    } catch (e) {
      console.error('Unable to save selected photo:', e);
      setError(e instanceof Error ? e.message : 'Unable to save this photo.');
    } finally { setSaving(false); }
  }

  async function save() {
    if (saving) return;
    const current = itemRef.current;
    if (!current.imageUri && Platform.OS !== 'web') { setError('Choose a photo first.'); return; }
    if (!current.imageUri && (!current.name.trim() || !current.category.trim())) {
      setError('Enter a name and category when adding clothing without a photo.');
      return;
    }
    request.current += 1;
    setAnalyzing(false);
    setSaving(true);
    setError('');
    try {
      await saveItem(saveable(current), draftBaseline.current ?? undefined);
      if (!initial) {
        draftBaseline.current = null;
        const next = blankItem();
        itemRef.current = next;
        setItem(next);
        setDraftSaved(false);
        setNotice('');
        touched.current.clear();
      }
      onSaved();
    } catch (e) {
      console.error('Unable to save clothing:', e);
      setError(e instanceof Error ? e.message : 'Unable to save this item.');
    } finally { setSaving(false); }
  }

  const original = item.originalImageUri ?? item.imageUri;
  return <View style={styles.form}>
    <Text style={[styles.body, { color: theme.mute }]}>{Platform.OS === 'web'
      ? 'Add details manually, with or without a photo. Photo analysis is not available on the web.'
      : 'Choose a flat-lay photo. Analysis stays on your device; you can edit every suggestion.'}</Text>
    <View style={styles.row}><SettingsButton label="Take photo" onPress={() => void pick('camera')} /><SettingsButton label="Choose from gallery" onPress={() => void pick('gallery')} /></View>
    {draftSaved && <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.ink }]}>Photo saved on this device. You can finish its details later.</Text>}
    {original ? <>
      <View style={styles.previews}>
        <View style={item.cutoutImageUri ? styles.half : styles.full}>
          <ClothingPhoto uri={original} label="Original clothing photo" />
          <Text style={[styles.caption, { color: theme.mute }]}>Original{item.imageUri === original ? ' · Selected' : ''}</Text>
          {item.cutoutImageUri && <SettingsButton label="Keep my photo" onPress={() => setItem((old) => ({ ...old, imageUri: original }))} />}
        </View>
        {item.cutoutImageUri && <View style={styles.half}>
          <ClothingPhoto uri={item.cutoutImageUri} label="Clothing on a clean backdrop" />
          <Text style={[styles.caption, { color: theme.mute }]}>Clean backdrop{item.imageUri === item.cutoutImageUri ? ' · Selected' : ''}</Text>
          <SettingsButton label="Use this" onPress={() => setItem((old) => ({ ...old, imageUri: old.cutoutImageUri ?? old.imageUri }))} />
        </View>}
      </View>
      {Platform.OS !== 'web' && <View style={styles.row}><SettingsButton label={analyzing ? 'Analyzing…' : 'Try again'} onPress={() => {
        if (!analyzing && !saving) void analyze(original, ++request.current);
      }} /></View>}
      {!!notice && <Text accessibilityLiveRegion="polite" style={[styles.body, { color: theme.mute }]}>{notice}</Text>}
    </> : null}
    {(original || Platform.OS === 'web') && <>
      {mainFields.map(({ key, label, placeholder }) => <SettingsInput key={key} label={label} value={item[key]} placeholder={placeholder}
        onChangeText={(text) => { touched.current.add(key); setItem((old) => ({ ...old, [key]: text })); }} />)}
      <SettingsButton label={showMore ? 'Hide extra details' : 'Edit extra details'} onPress={() => setShowMore((value) => !value)} />
      {showMore && <>
        {moreFields.map(({ key, label, placeholder }) => <SettingsInput key={key} label={label} value={item[key]} placeholder={placeholder}
          onChangeText={(text) => { touched.current.add(key); setItem((old) => ({ ...old, [key]: text })); }} />)}
        <Text style={[styles.label, { color: theme.mute }]}>Availability</Text>
        <SettingsChips single options={['closet', 'laundry', 'archived'] as const} selected={[item.status]} onSelect={(status) => setItem((old) => ({ ...old, status }))} />
      </>}
    </>}
    {!!error && <Text accessibilityRole="alert" style={[styles.body, { color: theme.accent }]}>{error}</Text>}
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: saving }} disabled={saving} onPress={() => void save()} style={[styles.save, { backgroundColor: theme.accent, opacity: saving ? 0.6 : 1 }]}>
      <Text style={[styles.saveText, { color: theme.onAccent }]}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add to closet'}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  form: { gap: 12, marginTop: 12 }, body: { fontFamily: 'Jost_400Regular', fontSize: 14 }, caption: { fontFamily: 'Jost_400Regular', fontSize: 12, marginVertical: 5 },
  label: { fontFamily: 'Jost_400Regular', fontSize: 12 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  previews: { flexDirection: 'row', gap: 10 }, half: { flex: 1 }, full: { width: '100%' },
  save: { padding: 12, borderRadius: 3, alignItems: 'center' }, saveText: { fontFamily: 'Jost_600SemiBold', fontSize: 15 },
});
