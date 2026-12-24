import type { ClothingItem } from './store';

export function mergeDraft(item: ClothingItem, baseline: ClothingItem, saved: ClothingItem): ClothingItem {
  if (item.id !== baseline.id || item.id !== saved.id) throw new Error('This draft no longer matches the saved item.');
  let merged = { ...item };
  const fields: (keyof ClothingItem)[] = [
    'imageUri', 'originalImageUri', 'cutoutImageUri', 'name', 'brand', 'category', 'subcategory',
    'primaryColor', 'secondaryColor', 'pattern', 'size', 'fit', 'purchaseDate', 'purchasePrice',
    'status', 'style', 'compatibility',
  ];
  for (const field of fields) {
    if (item[field] === baseline[field]) {
      merged = { ...merged, [field]: saved[field] };
    } else if (saved[field] !== baseline[field] && saved[field] !== item[field]) {
      throw new Error('This draft was edited in My Wardrobe. Open it there to resolve conflicting changes.');
    }
  }
  return { ...merged, needsReview: merged.name === 'Untitled clothing' || merged.category === 'Uncategorized' };
}
