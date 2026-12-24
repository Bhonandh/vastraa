import type { GarmentShape } from '@/components/garment';

export type SampleItem = {
  shape: GarmentShape;
  color: string;
  name: string;
  category: string;
};

export const sampleCloset = {
  ws: { shape: 'shirt', color: '#F7F3EA', name: 'White Oxford shirt', category: 'Shirts' },
  bs: { shape: 'shirt', color: '#8FA9C4', name: 'Blue linen shirt', category: 'Shirts' },
  wt: { shape: 'tee', color: '#F4F1E8', name: 'White plain T-shirt', category: 'T-shirts' },
  ot: { shape: 'tee', color: '#6B6E48', name: 'Olive polo T-shirt', category: 'T-shirts' },
  bt: { shape: 'tee', color: '#262628', name: 'Black T-shirt', category: 'T-shirts' },
  jn: { shape: 'pants', color: '#3D5675', name: 'Blue jeans', category: 'Pants' },
  ch: { shape: 'pants', color: '#B89C6E', name: 'Beige chinos', category: 'Pants' },
  tr: { shape: 'pants', color: '#3A3B40', name: 'Charcoal trousers', category: 'Pants' },
  s1: { shape: 'shorts', color: '#4A6C96', name: 'Blue shorts', category: 'Shorts' },
  s2: { shape: 'shorts', color: '#F1EDE3', name: 'White shorts', category: 'Shorts' },
  s3: { shape: 'shorts', color: '#C8B08A', name: 'Beige shorts', category: 'Shorts' },
  jk: { shape: 'jacket', color: '#25324A', name: 'Navy jacket', category: 'Accessories' },
  br: { shape: 'jacket', color: '#6E1F31', name: 'Burgundy jacket', category: 'Accessories' },
  sn: { shape: 'shoes', color: '#EFEBE1', name: 'White sneakers', category: 'Shoes' },
  lf: { shape: 'shoes', color: '#7A4A28', name: 'Brown loafers', category: 'Shoes' },
  fs: { shape: 'shoes', color: '#211C19', name: 'Black formal shoes', category: 'Shoes' },
  wa: { shape: 'watch', color: '#5A3A24', name: 'Analog watch', category: 'Watches' },
  bl: { shape: 'belt', color: '#4A2E1D', name: 'Brown belt', category: 'Accessories' },
  sg: { shape: 'shades', color: '#2B2A28', name: 'Sunglasses', category: 'Accessories' },
  ti: { shape: 'tie', color: '#6E1F31', name: 'Burgundy tie', category: 'Accessories' },
} satisfies Record<string, SampleItem>;

export type SampleItemId = keyof typeof sampleCloset;

type Occasion = {
  title: string;
  subtitle: string;
  looks: SampleItemId[][];
};

export const occasions = {
  casual: {
    title: 'Casual', subtitle: 'Everyday, relaxed',
    looks: [['wt', 'jn', 'sn', 'wa'], ['ot', 'ch', 'sn', 'sg'], ['bs', 's3', 'lf', 'wa']],
  },
  business: {
    title: 'Business Casual', subtitle: 'Smart office days',
    looks: [['bs', 'ch', 'lf', 'bl'], ['ws', 'tr', 'lf', 'wa'], ['ot', 'ch', 'lf', 'jk']],
  },
  formal: {
    title: 'Formal', subtitle: 'Meetings and occasions',
    looks: [['ws', 'tr', 'fs', 'jk', 'ti', 'wa'], ['bs', 'tr', 'fs', 'jk', 'bl'], ['ws', 'tr', 'fs', 'br', 'wa']],
  },
  night: {
    title: 'Night Out', subtitle: 'Evening plans',
    looks: [['bt', 'jn', 'lf', 'br'], ['bt', 'tr', 'fs', 'wa'], ['ws', 'jn', 'lf', 'jk']],
  },
  shopping: { title: 'Shopping', subtitle: 'Gaps in your closet', looks: [] },
  random: { title: 'Random Day', subtitle: 'Surprise me', looks: [] },
} satisfies Record<string, Occasion>;

export type OccasionId = keyof typeof occasions;

export function isOccasionId(value: string): value is OccasionId {
  return Object.hasOwn(occasions, value);
}

export function searchSampleCloset(query: string): SampleItemId[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    .map((word) => word.length > 3 ? word.replace(/s$/, '') : word);
  return (Object.keys(sampleCloset) as SampleItemId[]).filter((id) => {
    const item = sampleCloset[id];
    const text = `${item.name} ${item.category}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
