import type { GifAssetMap, GifMoodSlot } from '../game/types';

const DB_NAME = 'drunken_gif_reflux_media';
const STORE_NAME = 'portraits';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadAllGifAssets(): Promise<GifAssetMap> {
  const empty: GifAssetMap = { idle: null, tipsy: null, drunk: null, smug: null, player: null };
  if (typeof indexedDB === 'undefined') return empty;
  try {
    const db = await openDb();
    const slots: GifMoodSlot[] = ['idle', 'tipsy', 'drunk', 'smug', 'player'];
    const result: GifAssetMap = { ...empty };
    await Promise.all(
      slots.map(
        (slot) =>
          new Promise<void>((resolve) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(slot);
            req.onsuccess = () => {
              result[slot] = typeof req.result === 'string' ? req.result : null;
              resolve();
            };
            req.onerror = () => resolve();
          }),
      ),
    );
    return result;
  } catch {
    return empty;
  }
}

export async function saveGifSlot(slot: GifMoodSlot, dataUrl: string | null): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = dataUrl ? store.put(dataUrl, slot) : store.delete(slot);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function clearAllGifSlots(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  const allowed = ['image/gif', 'image/png', 'image/jpeg', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return Promise.reject(new Error('Please choose a GIF, WebP, PNG, or JPG image.'));
  }
  const maxBytes = 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    return Promise.reject(new Error('File is too large (max 12 MB).'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}
