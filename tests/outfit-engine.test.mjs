import assert from 'node:assert/strict';
import test from 'node:test';
import { generateOutfits, replacementsFor } from '../src/outfits/engine.ts';

const item = (id, category, extra = {}) => ({
  id, category, name: id, subcategory: '', primaryColor: 'Black', secondaryColor: '',
  pattern: 'Plain', style: '', compatibility: '', status: 'closet', ...extra,
});
const preferences = { styles: [], colors: [] };

test('requires a top and bottom and uses only available clothes', () => {
  const top = item('top', 'Shirts');
  const bottom = item('bottom', 'Pants');
  const laundry = item('laundry', 'Shoes', { status: 'laundry' });
  const archived = item('archived', 'Shirts', { status: 'archived' });
  assert.deepEqual(generateOutfits([top, laundry], 'casual', preferences, []), []);
  const outfits = generateOutfits([top, bottom, laundry, archived], 'casual', preferences, []);
  assert.ok(outfits.length);
  assert.ok(outfits.every((outfit) => outfit.every((piece) => piece.status === 'closet')));
});

test('favors occasion and preferred colors while penalizing multiple patterns', () => {
  const formal = item('formal', 'Shirts', { style: 'Formal', primaryColor: 'White' });
  const graphic = item('graphic', 'Shirts', { subcategory: 'Graphic', primaryColor: 'Orange', pattern: 'Print' });
  const trousers = item('trousers', 'Pants', { style: 'Formal', pattern: 'Check' });
  const outfits = generateOutfits([graphic, formal, trousers], 'formal', { styles: ['Formal'], colors: ['White'] }, []);
  assert.equal(outfits[0][0].id, 'formal');
});

test('ranks an unworn combination above an otherwise equal worn one', () => {
  const top = item('top', 'Shirts');
  const a = item('a', 'Pants');
  const b = item('b', 'Pants');
  const wears = [{ id: 'wear', outfitId: null, itemIds: ['top', 'a'], wornAt: '2025-01-01' }];
  const outfits = generateOutfits([top, a, b], 'casual', preferences, wears);
  assert.equal(outfits[0][1].id, 'b');
});

test('replacements exclude laundry, archived and already selected items', () => {
  const top = item('top', 'Shirts');
  const other = item('other', 'T-shirts');
  const laundry = item('laundry', 'Shirts', { status: 'laundry' });
  const archived = item('archived', 'Shirts', { status: 'archived' });
  assert.deepEqual(replacementsFor(top, [top, other, laundry, archived], [top]), [other]);
});

test('replacement cycles through every available alternative', () => {
  const tops = ['a', 'b', 'c'].map((id) => item(id, 'Shirts'));
  let current = tops[0];
  const visited = [];
  for (let i = 0; i < 3; i++) {
    current = replacementsFor(current, tops, [current])[0];
    visited.push(current.id);
  }
  assert.deepEqual(visited, ['b', 'c', 'a']);
});

test('Random Day varies its suggestions while excluding unavailable items', () => {
  const items = [
    item('a', 'Shirts'), item('b', 'Shirts'), item('c', 'Shirts'),
    item('pants', 'Pants'), item('wash', 'Shirts', { status: 'laundry' }),
  ];
  const first = generateOutfits(items, 'random', preferences, [], 2, () => 0);
  const second = generateOutfits(items, 'random', preferences, [], 2, () => 0.99);
  assert.notDeepEqual(first.map((look) => look[0].id), second.map((look) => look[0].id));
  assert.ok([...first, ...second].flat().every((piece) => piece.status === 'closet'));
});

test('laundry pieces in every slot never occur in any recommendation', () => {
  const items = [
    item('top', 'Shirts'), item('bottom', 'Pants'), item('shoes', 'Shoes'),
    item('wash-top', 'Shirts', { status: 'laundry' }),
    item('wash-bottom', 'Pants', { status: 'laundry' }),
    item('wash-shoes', 'Shoes', { status: 'laundry' }),
    item('wash-watch', 'Watches', { status: 'laundry' }),
  ];
  const outfits = generateOutfits(items, 'business', preferences, []);
  assert.ok(outfits.length > 0);
  assert.ok(outfits.flat().every((piece) => !piece.id.startsWith('wash-')));
});
