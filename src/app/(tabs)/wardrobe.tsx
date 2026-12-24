import { useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ClothingPhoto } from '@/components/clothing-photo';
import { Screen } from '@/components/screen';
import { SettingsChips, SettingsInput, SettingsTitle } from '@/components/settings';
import { useAppTheme } from '@/profile/profile';
import { useWardrobe } from '@/wardrobe/store';

export default function WardrobeScreen() {
  const theme = useAppTheme();
  const { items, loading, error } = useWardrobe();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [brand, setBrand] = useState('All');
  const [color, setColor] = useState('All');
  const [size, setSize] = useState('All');
  const [style, setStyle] = useState('All');
  const [type, setType] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(items.map((item) => item.category).filter(Boolean))], [items]);
  const options = (values: string[]) => ['All', ...new Set(values.filter(Boolean))];
  const extraFilters = [
    { label: 'Brand', selected: brand, select: setBrand, values: options(items.map((item) => item.brand)) },
    { label: 'Color', selected: color, select: setColor, values: options(items.flatMap((item) => [item.primaryColor, item.secondaryColor])) },
    { label: 'Size', selected: size, select: setSize, values: options(items.map((item) => item.size)) },
    { label: 'Style', selected: style, select: setStyle, values: options(items.map((item) => item.style)) },
    { label: 'Type', selected: type, select: setType, values: options(items.map((item) => item.subcategory)) },
  ];
  const filtered = items.filter((item) => {
    const words = search.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    const searchable = [item.name, item.brand, item.category, item.subcategory, item.primaryColor, item.secondaryColor, item.pattern, item.size, item.fit, item.style, item.compatibility].join(' ').toLocaleLowerCase();
    return (category === 'All' || item.category === category) && (status === 'All' || item.status === status.toLowerCase()) &&
      (brand === 'All' || item.brand === brand) && (color === 'All' || item.primaryColor === color || item.secondaryColor === color) &&
      (size === 'All' || item.size === size) && (style === 'All' || item.style === style) && (type === 'All' || item.subcategory === type) &&
      words.every((word) => searchable.includes(word));
  });
  return <Screen>
    <SettingsTitle>My wardrobe</SettingsTitle>
    {loading ? <Text style={[styles.caption, { color: theme.mute }]}>Loading wardrobe…</Text> : error ? <Text accessibilityRole="alert" style={[styles.caption, { color: theme.accent }]}>Could not load wardrobe: {error}</Text> : <>
      <Text style={[styles.caption, { color: theme.mute }]}>{items.length} {items.length === 1 ? 'piece' : 'pieces'} in your wardrobe.</Text>
      <View style={styles.filters}>
        <SettingsInput label="Search name, brand, color, size, style or type" value={search} onChangeText={setSearch} placeholder="Search wardrobe" />
        <Text style={[styles.caption, { color: theme.mute }]}>Category</Text>
        <SettingsChips single options={categories} selected={[category]} onSelect={setCategory} />
        <Text style={[styles.caption, { color: theme.mute }]}>Availability</Text>
        <SettingsChips single options={['All', 'Closet', 'Laundry', 'Archived']} selected={[status]} onSelect={setStatus} />
        {extraFilters.filter((filter) => filter.values.length > 1 || filter.selected !== 'All').map((filter) => <View key={filter.label} style={styles.filterGroup}>
          <Text style={[styles.caption, { color: theme.mute }]}>{filter.label}</Text>
          <SettingsChips single options={filter.values} selected={[filter.selected]} onSelect={filter.select} />
        </View>)}
      </View>
      {filtered.length === 0 && <Text style={[styles.caption, { color: theme.mute }]}>{items.length ? 'No clothing matches these filters.' : 'Add your first clothing photo to start your wardrobe.'}</Text>}
      <View style={styles.grid}>{filtered.map((item) => <View key={item.id} style={styles.column}>
        <Link href={{ pathname: '/clothing/[id]', params: { id: item.id } }} asChild><Pressable accessibilityRole="link" accessibilityLabel={`View ${item.name}`} style={StyleSheet.flatten([styles.card, { borderColor: theme.line, backgroundColor: theme.card }])}>
          <ClothingPhoto uri={item.imageUri} label={`${item.name} photo`} />
          <View style={styles.info}><Text style={[styles.name, { color: theme.ink }]}>{item.name}</Text><Text style={[styles.caption, { color: theme.mute }]}>{[item.brand, item.category, item.status, item.needsReview ? 'Details needed' : ''].filter(Boolean).join(' · ')}</Text></View>
        </Pressable></Link>
      </View>)}</View>
    </>}
  </Screen>;
}
const styles = StyleSheet.create({
  caption: { fontFamily: 'Jost_400Regular', fontSize: 13, marginTop: 6 }, filters: { gap: 8, marginVertical: 12 },
  filterGroup: { gap: 8 },
  grid: { rowGap: 16 }, column: { width: '100%' },
  card: { borderWidth: 1, borderRadius: 8, overflow: 'hidden' }, info: { padding: 12 }, name: { fontFamily: 'Jost_500Medium', fontSize: 16 },
});
