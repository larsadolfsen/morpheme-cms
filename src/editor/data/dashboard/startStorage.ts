import { START_FAB } from '../settings/fabScreens';
import { collectionOf } from '../../../schema';
import { collections } from '../settings/site';
import { nextRecent, unversioned, validEdits, versioned, type Versions } from './startView.mjs';

export const EDITS = 'editor-recent-edits';
export const SEEN = 'editor-seen-versions';

export function readStored<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

export function keepStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export const storedEdits = () => validEdits(unversioned(readStored(EDITS)));

export function storedSeen(): Versions | null {
  const seen = unversioned(readStored(SEEN)) as Versions | null;
  return seen && typeof seen === 'object' ? seen : null;
}

const startLists = collections.filter((c) => START_FAB.includes(c.id));
export const startListOf = (path: string) => collectionOf(startLists, path)?.collection;

export function rememberEdit(path: string, removed: string[] = []) {
  const saved = startListOf(path) ? [path] : [];
  if (!saved.length && !removed.length) return;
  keepStored(EDITS, versioned(nextRecent(storedEdits(), saved, removed)));
}
