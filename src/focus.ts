import { useEffect, useSyncExternalStore } from 'react';

let focused = 0;
const listeners = new Set<() => void>();

function change(by: number) {
  focused += by;
  if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-focus', focused > 0);
  listeners.forEach((l) => l());
}

export const useFocus = () =>
  useSyncExternalStore(
    (changed) => {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
    () => focused > 0,
    () => false,
  );

export function useFocusWhile(active: boolean) {
  useEffect(() => {
    if (!active) return;
    change(1);
    return () => change(-1);
  }, [active]);
}
