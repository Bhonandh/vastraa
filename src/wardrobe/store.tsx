import * as SQLite from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { migrateWardrobe } from './migrations';
import { mergeDraft } from './merge-draft';

export type ClothingItem = {
  id: string; imageUri: string; name: string; brand: string; category: string; subcategory: string;
  originalImageUri: string | null; cutoutImageUri: string | null; needsReview: boolean;
  primaryColor: string; secondaryColor: string; pattern: string; size: string; fit: string;
  purchaseDate: string; purchasePrice: string; status: 'closet' | 'laundry' | 'archived';
  style: string; compatibility: string; laundryAt: string | null;
};
export type Outfit = { id: string; occasion: string; itemIds: string[]; favorite: boolean; createdAt: string };
export type WearRecord = { id: string; outfitId: string | null; itemIds: string[]; wornAt: string };
export type WishlistItem = { id: string; name: string; purchased: boolean };

type WardrobeState = { items: ClothingItem[]; outfits: Outfit[]; wears: WearRecord[]; wishlist: WishlistItem[] };
type WardrobeContextValue = WardrobeState & {
  loading: boolean; error: string | null;
  retry: () => void;
  saveItem: (item: ClothingItem, baseline?: ClothingItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  setStatus: (id: string, status: ClothingItem['status']) => Promise<void>;
  saveOutfit: (outfit: Outfit) => Promise<void>;
  wearOutfit: (outfit: Outfit, laundryItemIds: string[]) => Promise<void>;
  saveWishlist: (item: WishlistItem) => Promise<void>;
};
const Context = createContext<WardrobeContextValue | null>(null);
const empty: WardrobeState = { items: [], outfits: [], wears: [], wishlist: [] };

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

async function openStore() {
  const db = await SQLite.openDatabaseAsync('vastraa-wardrobe.db');
  await migrateWardrobe(db);
  return db;
}

async function readState(db: SQLite.SQLiteDatabase): Promise<WardrobeState> {
  const rows = await db.getAllAsync<Omit<ClothingItem, 'needsReview'> & { needsReview: number }>('SELECT * FROM clothing ORDER BY rowid DESC');
  const items = rows.map((item) => ({ ...item, needsReview: !!item.needsReview }));
  const outfits = await db.getAllAsync<Omit<Outfit, 'itemIds' | 'favorite'> & { itemIds: string; favorite: number }>('SELECT * FROM outfits ORDER BY createdAt DESC');
  const wears = await db.getAllAsync<Omit<WearRecord, 'itemIds'> & { itemIds: string }>('SELECT * FROM wears ORDER BY wornAt DESC');
  const wishlist = await db.getAllAsync<Omit<WishlistItem, 'purchased'> & { purchased: number }>('SELECT * FROM wishlist ORDER BY rowid DESC');
  return {
    items,
    outfits: outfits.map((o) => ({ ...o, itemIds: JSON.parse(o.itemIds) as string[], favorite: !!o.favorite })),
    wears: wears.map((w) => ({ ...w, itemIds: JSON.parse(w.itemIds) as string[] })),
    wishlist: wishlist.map((w) => ({ ...w, purchased: !!w.purchased })),
  };
}

export function WardrobeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WardrobeState>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const dbRef = useRef<Promise<SQLite.SQLiteDatabase> | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const getDb = useCallback(() => {
    if (!dbRef.current) dbRef.current = openStore();
    return dbRef.current;
  }, []);
  useEffect(() => {
    let mounted = true;
    const load = queue.current.then(() => getDb().then(readState)).then((next) => { if (mounted) setState(next); }).catch((e: unknown) => {
      if (mounted) setError(e instanceof Error ? e.message : 'Unable to open your wardrobe.');
    }).finally(() => { if (mounted) setLoading(false); });
    queue.current = load;
    return () => { mounted = false; };
  }, [getDb, loadAttempt]);

  const retry = useCallback(() => {
    dbRef.current = null;
    setError(null);
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  const write = useCallback((operation: (db: SQLite.SQLiteDatabase) => Promise<void>): Promise<void> => {
    const task = queue.current.then(async () => {
      const db = await getDb();
      await db.withTransactionAsync(() => operation(db));
      setState(await readState(db));
      setError(null);
    });
    queue.current = task.catch(() => {});
    return task;
  }, [getDb]);

  const saveItem = useCallback((item: ClothingItem, baseline?: ClothingItem) => write(async (db) => {
    if (baseline) {
      const saved = await db.getFirstAsync<Omit<ClothingItem, 'needsReview'> & { needsReview: number }>('SELECT * FROM clothing WHERE id = ?', item.id);
      if (!saved) throw new Error('This draft no longer exists in My Wardrobe.');
      item = mergeDraft(item, baseline, { ...saved, needsReview: !!saved.needsReview });
    }
    if (!item.id || !item.name.trim() || !item.category.trim() || (Platform.OS !== 'web' && !item.imageUri)) {
      throw new Error(Platform.OS === 'web' ? 'Name and category are required.' : 'Photo, name and category are required.');
    }
    const old = await db.getFirstAsync<Pick<ClothingItem, 'status' | 'laundryAt'>>('SELECT status, laundryAt FROM clothing WHERE id = ?', item.id);
    const laundryAt = item.status === 'laundry' ? (old?.status === 'laundry' ? old.laundryAt : new Date().toISOString()) : null;
    await db.runAsync(`INSERT INTO clothing (id,imageUri,name,brand,category,subcategory,primaryColor,secondaryColor,pattern,size,fit,purchaseDate,purchasePrice,status,style,compatibility,laundryAt,originalImageUri,cutoutImageUri,needsReview)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET imageUri=excluded.imageUri,name=excluded.name,brand=excluded.brand,category=excluded.category,subcategory=excluded.subcategory,primaryColor=excluded.primaryColor,secondaryColor=excluded.secondaryColor,pattern=excluded.pattern,size=excluded.size,fit=excluded.fit,purchaseDate=excluded.purchaseDate,purchasePrice=excluded.purchasePrice,status=excluded.status,style=excluded.style,compatibility=excluded.compatibility,laundryAt=excluded.laundryAt,originalImageUri=excluded.originalImageUri,cutoutImageUri=excluded.cutoutImageUri,needsReview=excluded.needsReview`,
      item.id, item.imageUri, item.name, item.brand, item.category, item.subcategory, item.primaryColor, item.secondaryColor, item.pattern, item.size, item.fit, item.purchaseDate, item.purchasePrice, item.status, item.style, item.compatibility, laundryAt, item.originalImageUri ?? item.imageUri, item.cutoutImageUri, item.needsReview ? 1 : 0);
  }), [write]);
  const deleteItem = useCallback((id: string) => write(async (db) => {
    const result = await db.runAsync('DELETE FROM clothing WHERE id = ?', id);
    if (!result.changes) throw new Error('This item no longer exists.');
  }), [write]);
  const setStatus = useCallback((id: string, status: ClothingItem['status']) => write(async (db) => {
    const result = await db.runAsync(`UPDATE clothing SET laundryAt = CASE WHEN ? = 'laundry' THEN CASE WHEN status = 'laundry' THEN laundryAt ELSE ? END ELSE NULL END, status = ? WHERE id = ?`, status, new Date().toISOString(), status, id);
    if (!result.changes) throw new Error('This item no longer exists.');
  }), [write]);
  const saveOutfit = useCallback((outfit: Outfit) => write(async (db) => {
    await db.runAsync('INSERT INTO outfits (id,occasion,itemIds,favorite,createdAt) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET occasion=excluded.occasion,itemIds=excluded.itemIds,favorite=excluded.favorite,createdAt=excluded.createdAt', outfit.id, outfit.occasion, JSON.stringify(outfit.itemIds), outfit.favorite ? 1 : 0, outfit.createdAt);
  }), [write]);
  const wearOutfit = useCallback((outfit: Outfit, laundryItemIds: string[]) => write(async (db) => {
    const unique = new Set(outfit.itemIds);
    if (!outfit.id || !unique.size || unique.size !== outfit.itemIds.length || laundryItemIds.some((id) => !unique.has(id))) throw new Error('Select valid outfit items before recording a wear.');
    for (const id of unique) {
      const item = await db.getFirstAsync<{ status: string }>('SELECT status FROM clothing WHERE id = ?', id);
      if (!item || item.status !== 'closet') throw new Error('Every outfit item must be available in your closet.');
    }
    const now = new Date().toISOString();
    await db.runAsync('INSERT INTO outfits (id,occasion,itemIds,favorite,createdAt) VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
      outfit.id, outfit.occasion, JSON.stringify(outfit.itemIds), outfit.favorite ? 1 : 0, outfit.createdAt);
    await db.runAsync('INSERT INTO wears (id,outfitId,itemIds,wornAt) VALUES (?,?,?,?)', createId(), outfit.id || null, JSON.stringify(outfit.itemIds), now);
    for (const id of new Set(laundryItemIds)) await db.runAsync("UPDATE clothing SET status = 'laundry', laundryAt = ? WHERE id = ?", now, id);
  }), [write]);
  const saveWishlist = useCallback((item: WishlistItem) => write(async (db) => {
    await db.runAsync('INSERT INTO wishlist (id,name,purchased) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,purchased=excluded.purchased', item.id, item.name, item.purchased ? 1 : 0);
  }), [write]);

  return <Context.Provider value={{ ...state, loading, error, retry, saveItem, deleteItem, setStatus, saveOutfit, wearOutfit, saveWishlist }}>{children}</Context.Provider>;
}

export function useWardrobe(): WardrobeContextValue {
  const value = useContext(Context);
  if (!value) throw new Error('useWardrobe must be used within WardrobeProvider');
  return value;
}
