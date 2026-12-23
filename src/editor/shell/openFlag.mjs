export function createFlag(initial = false) {
  let value = initial;
  const listeners = new Set();
  return {
    get: () => value,
    set(next) {
      if (value === next) return;
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(changed) {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
  };
}
