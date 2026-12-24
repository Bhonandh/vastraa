import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeDraft } from '../src/wardrobe/merge-draft.ts';

const draft = {
  id: 'item', imageUri: 'original', originalImageUri: 'original', cutoutImageUri: null,
  name: 'Untitled clothing', category: 'Uncategorized', needsReview: true, brand: '',
  subcategory: '', primaryColor: '', secondaryColor: '', pattern: '', size: '', fit: '',
  purchaseDate: '', purchasePrice: '', status: 'closet', style: '', compatibility: '', laundryAt: null,
};

test('saving an open Add draft preserves edits made in My Wardrobe', () => {
  const saved = { ...draft, name: 'Edited shirt', category: 'Shirts', needsReview: false };
  const addForm = { ...draft, primaryColor: 'Blue' };
  const result = mergeDraft(addForm, draft, saved);
  assert.equal(result.name, 'Edited shirt');
  assert.equal(result.category, 'Shirts');
  assert.equal(result.primaryColor, 'Blue');
  assert.equal(result.needsReview, false);
});

test('conflicting edits are rejected rather than overwritten', () => {
  assert.throws(() => mergeDraft({ ...draft, name: 'Add edit' }, draft, { ...draft, name: 'Wardrobe edit' }), /conflicting changes/);
});
