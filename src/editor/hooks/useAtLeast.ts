import { type Breakpoint, atLeast } from '../../../lib/breakpoints.mjs';
import { useSyncExternalStore } from 'react';

type Name = Exclude<Breakpoint, 'compact'>;

function windowStore(name: Name) {
  const list = matchMedia(atLeast(name));
  const listeners = new Set<() => void>();
  list.addEventListener('change', () => listeners.forEach((l) => l()));
  return {
    subscribe: (changed: () => void) => {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
    matches: () => list.matches,
  };
}

const stores = new Map<Name, ReturnType<typeof windowStore>>();

function storeOf(name: Name) {
  const store = stores.get(name) ?? windowStore(name);
  stores.set(name, store);
  return store;
}

export function useAtLeast(name: Name) {
  const { subscribe, matches } = storeOf(name);
  return useSyncExternalStore(subscribe, matches);
}
