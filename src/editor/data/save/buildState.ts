import { useSyncExternalStore } from 'react';

export type BuildState = 'idle' | 'updating';

let state: BuildState = 'idle';
const listeners = new Set<() => void>();

export function setBuildState(next: BuildState) {
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
}

const subscribe = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};

export const useBuildState = (): BuildState =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => 'idle',
  );
