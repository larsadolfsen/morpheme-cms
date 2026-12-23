import type { Collection } from '../../../schema';
import { viewOfSaved } from '../../data/save/savedView.mjs';
import type { Sort } from './listItems';

export type View = 'list' | 'menu';

export const seoKey = (c: Collection) => `editor-seo-${c.id}`;

export function savedSeo(c: Collection): boolean {
  try {
    return localStorage.getItem(seoKey(c)) === 'show';
  } catch {
    return false;
  }
}

export const viewKey = (c: Collection) => `editor-view-${c.id}`;

export function savedView(c: Collection): View {
  try {
    return viewOfSaved(localStorage.getItem(viewKey(c)));
  } catch {
    return 'list';
  }
}

export const openKey = (c: Collection) => `editor-menu-${c.id}`;

export function savedOpen(c: Collection): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(openKey(c)) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

export const sortKey = (c: Collection) => `editor-sort-${c.id}`;

export function savedSort(c: Collection, sorts: Sort[], first: Sort): Sort {
  try {
    const s = localStorage.getItem(sortKey(c)) as Sort | null;
    if (s && sorts.includes(s)) return s;
  } catch {}
  return first;
}
