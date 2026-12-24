import type { ClothingItem, WearRecord } from '@/wardrobe/store';

type Preferences = { styles: string[]; colors: string[] };
type Slot = 'top' | 'bottom' | 'shoes' | 'accessory';

function slotFor(item: ClothingItem): Slot | null {
  const category = item.category.toLowerCase();
  if (/shirt|top|polo/.test(category)) return 'top';
  if (/pants|trouser|jean|shorts|skirt/.test(category)) return 'bottom';
  if (/shoe|sneaker|loafer|sandal|footwear/.test(category)) return 'shoes';
  if (/accessor|watch|jacket|belt|tie/.test(category)) return 'accessory';
  return null;
}

function isNeutral(color: string) {
  return /\b(black|white|grey|gray|navy|beige|cream|brown|tan|charcoal)\b/i.test(color);
}

function itemScore(item: ClothingItem, occasion: string, preferences: Preferences, wearCount: number) {
  const text = `${item.name} ${item.subcategory} ${item.style} ${item.compatibility}`.toLowerCase();
  const style = item.style.toLowerCase();
  let score = preferences.styles.some((value) => style.includes(value.toLowerCase())) ? 3 : 0;
  if (preferences.colors.some((value) => item.primaryColor.toLowerCase() === value.toLowerCase())) score += 2;
  if (occasion === 'formal') score += /formal|smart|classic/.test(text) ? 4 : /sport|graphic/.test(text) ? -3 : 0;
  if (occasion === 'business') score += /formal|smart|classic|office/.test(text) ? 3 : /sport|graphic/.test(text) ? -2 : 0;
  if (occasion === 'casual') score += /casual|relaxed|sport/.test(text) ? 2 : 0;
  if (occasion === 'night') score += /evening|night|formal/.test(text) ? 2 : 0;
  score -= wearCount;
  return score;
}

function combinationScore(items: ClothingItem[], scores: Map<string, number>, wornKeys: Set<string>) {
  let score = items.reduce((total, item) => total + (scores.get(item.id) ?? 0), 0);
  const colors = items.map((item) => item.primaryColor.trim().toLowerCase()).filter(Boolean);
  const nonNeutral = new Set(colors.filter((color) => !isNeutral(color)));
  if (nonNeutral.size > 1) score -= (nonNeutral.size - 1) * 2;
  const patterned = items.filter((item) => item.pattern.trim() && !/^(plain|solid|none)$/i.test(item.pattern.trim())).length;
  if (patterned > 1) score -= (patterned - 1) * 4;
  const key = items.map((item) => item.id).sort().join('|');
  if (wornKeys.has(key)) score -= 12;
  return score;
}

export function generateOutfits(
  items: ClothingItem[],
  occasion: string,
  preferences: Preferences,
  wears: WearRecord[],
  limit = 12,
  random = Math.random,
): ClothingItem[][] {
  const available = items.filter((item) => item.status === 'closet');
  const wearCounts = new Map<string, number>();
  const wornKeys = new Set<string>();
  for (const wear of wears) {
    wornKeys.add([...wear.itemIds].sort().join('|'));
    for (const id of wear.itemIds) wearCounts.set(id, (wearCounts.get(id) ?? 0) + 1);
  }
  const scores = new Map(available.map((item) => [item.id, itemScore(item, occasion, preferences, wearCounts.get(item.id) ?? 0)]));
  const candidates = (slot: Slot) => available.filter((item) => slotFor(item) === slot)
    .sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0))
    .slice(0, 12);
  const tops = candidates('top');
  const bottoms = candidates('bottom');
  const shoes = candidates('shoes');
  const accessories = candidates('accessory');
  if (!tops.length || !bottoms.length) return [];

  const combinations: { items: ClothingItem[]; score: number }[] = [];
  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes.length ? shoes : [null]) {
        const base = [top, bottom, ...(shoe ? [shoe] : [])];
        const options = accessories.length ? [null, ...accessories.slice(0, 4)] : [null];
        for (const accessory of options) {
          const outfit = accessory ? [...base, accessory] : base;
          combinations.push({ items: outfit, score: combinationScore(outfit, scores, wornKeys) });
        }
      }
    }
  }
  combinations.sort((a, b) => b.score - a.score);
  const count = Math.max(0, limit);
  const pool = combinations.slice(0, occasion === 'random' ? count * 3 : count);
  if (occasion === 'random') {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }
  return pool.slice(0, count).map((entry) => entry.items);
}

export function replacementsFor(item: ClothingItem, items: ClothingItem[], current: ClothingItem[]): ClothingItem[] {
  const slot = slotFor(item);
  const currentIndex = items.findIndex((candidate) => candidate.id === item.id);
  const ordered = [...items.slice(currentIndex + 1), ...items.slice(0, currentIndex + 1)];
  return ordered.filter((candidate) => candidate.status === 'closet' && slot !== null && slotFor(candidate) === slot &&
    candidate.id !== item.id && !current.some((existing) => existing.id === candidate.id));
}
