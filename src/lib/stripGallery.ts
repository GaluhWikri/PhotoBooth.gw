import type { LayoutType } from '../components/ChooseLayout';

const DB_NAME = 'gstudio';
const DB_VERSION = 1;
const STORE = 'strips';
const MAX_STRIPS = 8;

/** Strip yang sudah selesai dirender, disimpan lokal agar bisa dilihat lagi. */
export interface FinishedStrip {
  id: string;
  dataUrl: string;
  layoutTitle: string;
  layoutType: LayoutType;
  aspectRatio: number;
  photoCount: number;
  createdAt: number;
  /** Link ?duo=<id> bila strip berasal dari sesi Duo Split. */
  shareUrl?: string;
}

const isFinishedStrip = (value: unknown): value is FinishedStrip => {
  if (!value || typeof value !== 'object') return false;
  if (!('id' in value) || typeof value.id !== 'string') return false;
  if (!('dataUrl' in value) || typeof value.dataUrl !== 'string') return false;
  if (!('createdAt' in value) || typeof value.createdAt !== 'number') return false;
  return value.dataUrl.startsWith('data:image/');
};

/**
 * IndexedDB, bukan localStorage: strip JPEG ±650 KB dan kuota localStorage hanya ~5 MB,
 * sedangkan IndexedDB memberi puluhan MB sehingga foto bisa disimpan tanpa dikompres ulang.
 */
const openDb = (): Promise<IDBDatabase> => {
  const loaded = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB tidak bisa dibuka.'));
  });
  return loaded;
};

const withStore = async <T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const db = await openDb();
  const settled = new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Operasi IndexedDB gagal.'));
    tx.oncomplete = () => db.close();
  });
  return settled;
};

export const listStrips = async (): Promise<FinishedStrip[]> => {
  try {
    const rows = await withStore<unknown[]>('readonly', (store) => store.getAll());
    return rows
      .filter(isFinishedStrip)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, MAX_STRIPS);
  } catch {
    return [];
  }
};

export const getStrip = async (id: string): Promise<FinishedStrip | null> => {
  try {
    const row = await withStore<unknown>('readonly', (store) => store.get(id));
    return isFinishedStrip(row) ? row : null;
  } catch {
    return null;
  }
};

/** Simpan strip baru dan buang yang paling lama supaya hanya 8 terakhir tersisa. */
export const saveStrip = async (
  input: Omit<FinishedStrip, 'id' | 'createdAt'>,
): Promise<FinishedStrip> => {
  const entry: FinishedStrip = {
    ...input,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
  };
  try {
    await withStore('readwrite', (store) => store.put(entry));
    const all = await listStrips();
    await Promise.all(
      all.slice(MAX_STRIPS).map((strip) =>
        withStore('readwrite', (store) => store.delete(strip.id)),
      ),
    );
  } catch (error) {
    console.error('Gagal menyimpan strip:', error);
  }
  return entry;
};

export const deleteStrip = async (id: string): Promise<void> => {
  try {
    await withStore('readwrite', (store) => store.delete(id));
  } catch (error) {
    console.error('Gagal menghapus strip:', error);
  }
};
