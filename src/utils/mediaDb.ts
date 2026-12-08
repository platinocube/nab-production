// Lightweight IndexedDB store for locally uploaded photos and videos in the Admin Dashboard
const DB_NAME = 'nab_production_media_db';
const STORE_NAME = 'media_blobs';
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

export async function saveMediaBlob(id: string, file: Blob): Promise<string> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, id);
    tx.oncomplete = () => resolve(`idb://${id}`);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaBlobUrl(ref: string): Promise<string> {
  if (!ref.startsWith('idb://')) return ref;
  const id = ref.slice('idb://'.length);
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const blob = req.result as Blob | undefined;
      if (!blob) {
        resolve('');
        return;
      }
      resolve(URL.createObjectURL(blob));
    };
    req.onerror = () => resolve('');
  });
}

export async function deleteMediaBlob(ref: string): Promise<void> {
  if (!ref.startsWith('idb://')) return;
  const id = ref.slice('idb://'.length);
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
