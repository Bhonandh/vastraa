import type { SQLiteDatabase } from 'expo-sqlite';

type MigrationDatabase = Pick<SQLiteDatabase, 'getFirstAsync' | 'withTransactionAsync' | 'execAsync'>;

export async function migrateWardrobe(db: MigrationDatabase): Promise<void> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((version?.user_version ?? 0) > 2) throw new Error('This wardrobe was created by a newer version of the app.');
  if ((version?.user_version ?? 0) < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS clothing (
          id TEXT PRIMARY KEY NOT NULL, imageUri TEXT NOT NULL, name TEXT NOT NULL, brand TEXT NOT NULL,
          category TEXT NOT NULL, subcategory TEXT NOT NULL, primaryColor TEXT NOT NULL, secondaryColor TEXT NOT NULL,
          pattern TEXT NOT NULL, size TEXT NOT NULL, fit TEXT NOT NULL, purchaseDate TEXT NOT NULL,
          purchasePrice TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('closet','laundry','archived')),
          style TEXT NOT NULL, compatibility TEXT NOT NULL, laundryAt TEXT
        );
        CREATE TABLE IF NOT EXISTS outfits (id TEXT PRIMARY KEY NOT NULL, occasion TEXT NOT NULL, itemIds TEXT NOT NULL, favorite INTEGER NOT NULL, createdAt TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS wears (id TEXT PRIMARY KEY NOT NULL, outfitId TEXT, itemIds TEXT NOT NULL, wornAt TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS wishlist (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, purchased INTEGER NOT NULL);
        PRAGMA user_version = 1;
      `);
    });
  }
  if ((version?.user_version ?? 0) < 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        ALTER TABLE clothing ADD COLUMN originalImageUri TEXT;
        ALTER TABLE clothing ADD COLUMN cutoutImageUri TEXT;
        ALTER TABLE clothing ADD COLUMN needsReview INTEGER NOT NULL DEFAULT 0;
        UPDATE clothing SET originalImageUri = imageUri;
        PRAGMA user_version = 2;
      `);
    });
  }
}
