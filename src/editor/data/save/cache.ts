import type { RepoFile, Viewer } from './github';

export type Cached = { commit: string; files: RepoFile[]; user: Viewer; folders?: string };

const STORE = 'cache';
const KEY = 'files';

function open(): Promise<IDBDatabase> {
  if (import.meta.env.DEV) return Promise.reject(new Error('Every site on your own computer has the same address'));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('editor', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readCache(): Promise<Cached | null> {
  try {
    const db = await open();
    return await new Promise((resolve) => {
      const request = db.transaction(STORE).objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve((request.result as Cached | undefined) ?? null);
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function writeCache(cached: Cached | null) {
  try {
    const store = (await open()).transaction(STORE, 'readwrite').objectStore(STORE);
    if (cached) store.put(cached, KEY);
    else store.delete(KEY);
  } catch {}
}
