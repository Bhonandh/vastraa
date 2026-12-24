import type { ClothingItem, WearRecord } from '@/wardrobe/store';

type Gap = { name: string; category: RegExp; attributes?: RegExp };

const essentials: Gap[] = [
  { name: 'Casual shirt', category: /^(?!.*t-?shirt).*shirt/i, attributes: /casual|linen|oxford/i },
  { name: 'Neutral T-shirt', category: /t-shirt|tee/i, attributes: /black|white|grey|gray|navy|beige|cream/i },
  { name: 'Formal trousers', category: /pants|trouser/i, attributes: /formal|trouser/i },
  { name: 'Black shorts', category: /shorts/i, attributes: /black/i },
  { name: 'Formal shoes', category: /shoe/i, attributes: /formal|loafer|oxford/i },
  { name: 'Sports shoes', category: /shoe/i, attributes: /sport|sneaker|trainer/i },
  { name: 'Watch', category: /watch/i },
  { name: 'Belt', category: /accessor/i, attributes: /belt/i },
];

export function wardrobeGaps(items: ClothingItem[]): string[] {
  const owned = items.filter((item) => item.status !== 'archived');
  return essentials.filter((gap) => !owned.some((item) => gap.category.test(item.category) &&
    (!gap.attributes || gap.attributes.test(`${item.name} ${item.category} ${item.subcategory} ${item.primaryColor} ${item.secondaryColor} ${item.style}`))))
    .map((gap) => gap.name);
}

export function wearCounts(items: ClothingItem[], wears: WearRecord[]) {
  return items.filter((item) => item.status !== 'archived').map((item) => ({
    item,
    count: wears.reduce((sum, wear) => sum + Number(wear.itemIds.includes(item.id)), 0),
  })).sort((a, b) => b.count - a.count);
}
