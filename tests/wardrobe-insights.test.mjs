import assert from 'node:assert/strict';
import test from 'node:test';
import { wardrobeGaps, wearCounts } from '../src/wardrobe-insights.ts';

const item = (id, category, extra = {}) => ({
  id, name: id, category, subcategory: '', primaryColor: '', secondaryColor: '', style: '', status: 'closet', ...extra,
});

test('gaps include missing essentials and count laundry but not archived clothes', () => {
  const items = [
    item('black shorts', 'Shorts', { primaryColor: 'Black', status: 'laundry' }),
    item('dress shoes', 'Shoes', { subcategory: 'Formal', status: 'archived' }),
    item('casual tee', 'T-shirts', { style: 'Casual' }),
  ];
  const gaps = wardrobeGaps(items);
  assert.ok(!gaps.includes('Black shorts'));
  assert.ok(gaps.includes('Formal shoes'));
  assert.ok(gaps.includes('Casual shirt'));
});

test('wear counts track individual items and omit archived pieces', () => {
  const items = [item('a', 'Shirts'), item('b', 'Pants'), item('c', 'Shoes', { status: 'archived' })];
  const wears = [{ itemIds: ['a', 'b'] }, { itemIds: ['a', 'c'] }];
  assert.deepEqual(wearCounts(items, wears).map(({ item, count }) => [item.id, count]), [['a', 2], ['b', 1]]);
});
