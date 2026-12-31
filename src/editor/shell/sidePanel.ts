import { useSyncExternalStore } from 'react';

let panels = 0;
const listeners = new Set<() => void>();
const subscribe = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};

function hold(by: 1 | -1) {
  panels += by;
  listeners.forEach((l) => l());
}

export function holdPanelOpen() {
  hold(1);
  return () => hold(-1);
}

export const usePanelOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => panels > 0,
    () => false,
  );
