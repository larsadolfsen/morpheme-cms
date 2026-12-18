let slot: HTMLDivElement | null = null;
const watchers = new Set<() => void>();

export const watchFabSlot = (watcher: () => void) => {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
};

export const getFabSlot = () => slot;

const setFabSlot = (next: HTMLDivElement | null) => {
  slot = next;
  watchers.forEach((watcher) => watcher());
};

export function fabSlotRef(next: HTMLDivElement | null) {
  setFabSlot(next);
  return () => {
    if (slot === next) setFabSlot(null);
  };
}
