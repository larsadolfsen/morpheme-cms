import { useSyncExternalStore } from 'react';

export type BuildState = 'idle' | 'updating';
export type BuildProgress = { step: 'idle' | 'publishing' | 'live' } | { step: 'not-live'; buildUrl: string | null };

const IDLE: BuildProgress = { step: 'idle' };
let progress: BuildProgress = IDLE;
const listeners = new Set<() => void>();

function set(next: BuildProgress) {
  if (next.step === progress.step && (next.step !== 'not-live' || (progress as typeof next).buildUrl === next.buildUrl)) return;
  progress = next;
  listeners.forEach((l) => l());
}

export const setBuildState = (next: BuildState) => set(next === 'updating' ? { step: 'publishing' } : IDLE);
export const setBuildResult = (online: boolean, buildUrl: string | null = null) =>
  set(online ? { step: 'live' } : { step: 'not-live', buildUrl });

const subscribe = (changed: () => void) => {
  listeners.add(changed);
  return () => listeners.delete(changed);
};

export const useBuildProgress = () =>
  useSyncExternalStore(
    subscribe,
    () => progress,
    () => IDLE,
  );

export const useBuildState = (): BuildState => (useBuildProgress().step === 'publishing' ? 'updating' : 'idle');
