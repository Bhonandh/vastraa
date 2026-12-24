import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrateWardrobe } from '../src/wardrobe/migrations.ts';

function adapter(sqlite) {
  return {
    async getFirstAsync(sql) { return sqlite.prepare(sql).get() ?? null; },
    async execAsync(sql) { sqlite.exec(sql); },
    async withTransactionAsync(action) {
      sqlite.exec('BEGIN');
      try {
        await action();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

test('upgrading a v1 wardrobe preserves photos, outfits and wear history', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(`
    CREATE TABLE clothing (id TEXT PRIMARY KEY, imageUri TEXT, name TEXT, status TEXT);
    CREATE TABLE outfits (id TEXT PRIMARY KEY, itemIds TEXT);
    CREATE TABLE wears (id TEXT PRIMARY KEY, itemIds TEXT);
    CREATE TABLE wishlist (id TEXT PRIMARY KEY, name TEXT);
    INSERT INTO clothing VALUES ('shirt', 'file:///shirt.jpg', 'Shirt', 'laundry');
    INSERT INTO outfits VALUES ('outfit', '["shirt"]');
    INSERT INTO wears VALUES ('wear', '["shirt"]');
    INSERT INTO wishlist VALUES ('wish', 'Shoes');
    PRAGMA user_version = 1;
  `);
  const db = adapter(sqlite);
  await migrateWardrobe(db);
  const item = sqlite.prepare('SELECT * FROM clothing').get();
  assert.equal(item.imageUri, 'file:///shirt.jpg');
  assert.equal(item.originalImageUri, item.imageUri);
  assert.equal(item.cutoutImageUri, null);
  assert.equal(item.needsReview, 0);
  assert.equal(item.status, 'laundry');
  for (const table of ['outfits', 'wears', 'wishlist']) {
    assert.equal(sqlite.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count, 1);
  }
  assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 2);
  await migrateWardrobe(db);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM clothing').get().count, 1);
  sqlite.close();
});

test('a fresh wardrobe creates the current schema', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrateWardrobe(adapter(sqlite));
  assert.equal(sqlite.prepare('PRAGMA user_version').get().user_version, 2);
  const columns = sqlite.prepare('PRAGMA table_info(clothing)').all().map((column) => column.name);
  for (const column of ['imageUri', 'originalImageUri', 'cutoutImageUri', 'needsReview']) assert.ok(columns.includes(column));
  sqlite.close();
});
