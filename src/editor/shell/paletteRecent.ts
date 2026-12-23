import { clearRecent, readRecent, type RecentState } from '../../../lib/actionRules.mjs';
import { readSearches } from '../../../lib/recentSearches.mjs';

const KEY = 'editor-recent-actions';

export function loadRecent(): RecentState {
  try {
    return readRecent(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return clearRecent();
  }
}

export function saveRecent(state: RecentState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export function forgetRecent() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(SEARCHES);
  } catch {}
}

const SEARCHES = 'editor-recent-searches';

export function loadSearches(): string[] {
  try {
    return readSearches(JSON.parse(localStorage.getItem(SEARCHES) ?? 'null'));
  } catch {
    return [];
  }
}

export function saveSearches(list: string[]) {
  try {
    localStorage.setItem(SEARCHES, JSON.stringify(list));
  } catch {}
}
