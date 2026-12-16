import { toggle } from './blockSelectionRules.mjs';

export type BlockSelection = { places: number[]; version: number };

let snapshot: BlockSelection = { places: [], version: 0 };
let ours = false;
const listeners = new Set<() => void>();
const emit = (places: number[]) => {
  snapshot = { places, version: snapshot.version + 1 };
  listeners.forEach((listener) => listener());
};

export const blockSelection = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: (): BlockSelection => snapshot,
  places: (): number[] => snapshot.places,
  set(next: number[]) {
    const now = snapshot.places;
    if (next.length === now.length && next.every((p, i) => p === now[i])) return;
    emit(next);
  },
  toggle(place: number) {
    blockSelection.set(toggle(snapshot.places, place));
  },
  clear() {
    blockSelection.set([]);
  },
  refresh() {
    if (snapshot.places.length) emit(snapshot.places);
  },
  own(change: () => void) {
    ours = true;
    try {
      change();
    } finally {
      ours = false;
    }
  },
  owned: () => ours,
};
