import { useSyncExternalStore } from 'react';
import { createFlag } from './openFlag.mjs';

export type ShortcutRow = { id: string; label: string; key: string };

const flag = createFlag();
let rows: ShortcutRow[] = [];
const listeners = new Set<() => void>();

export const openShortcuts = () => flag.set(true);
export const closeShortcuts = () => flag.set(false);
export const useShortcutsOpen = () => useSyncExternalStore(flag.subscribe, flag.get, () => false);

export function setShortcutRows(next: ShortcutRow[]) {
  rows = next;
  listeners.forEach((l) => l());
}
export const useShortcutRows = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => rows,
    () => rows,
  );
