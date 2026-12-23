import { useSyncExternalStore } from 'react';

export type EditorCtx = {
  text: boolean;
  section: boolean;
  active: string[];
  levels: number[];
};

const none: EditorCtx = { text: false, section: false, active: [], levels: [2, 3] };
let value = none;
let focus: (() => void) | null = null;
const listeners = new Set<() => void>();

const same = (a: EditorCtx, b: EditorCtx) =>
  a.text === b.text && a.section === b.section && a.active.join() === b.active.join() && a.levels.join() === b.levels.join();

export const editorCtx = {
  get: () => value,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  set(next: EditorCtx) {
    if (same(value, next)) return;
    value = next;
    listeners.forEach((l) => l());
  },
  clear() {
    if (value === none) return;
    value = none;
    focus = null;
    listeners.forEach((l) => l());
  },
  setFocus(fn: (() => void) | null) {
    focus = fn;
  },
  focus: () => focus?.(),
};

export const useEditorCtx = () => useSyncExternalStore(editorCtx.subscribe, editorCtx.get, () => none);
