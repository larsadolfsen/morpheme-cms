import { useSyncExternalStore } from 'react';

const KEY = 'editor-sidebar';
let open = (() => {
  try {
    return localStorage.getItem(KEY) !== 'closed';
  } catch {
    return true;
  }
})();
const listeners = new Set<() => void>();

export function setSidebar(next: boolean) {
  open = next;
  try {
    localStorage.setItem(KEY, next ? 'open' : 'closed');
  } catch {}
  listeners.forEach((l) => l());
}

export const useSidebar = () =>
  useSyncExternalStore(
    (changed) => {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
    () => open,
    () => true,
  );
