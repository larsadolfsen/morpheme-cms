import { useCallback, useSyncExternalStore } from 'react';
import { setSidebar, useSidebar } from '../data/settings/sidebar';
import { useMenuLayout } from '../hooks/useMenuLayout';

let modalOpen = false;
const listeners = new Set<() => void>();

function setModal(next: boolean) {
  modalOpen = next;
  listeners.forEach((l) => l());
}

const useModalOpen = () =>
  useSyncExternalStore(
    (changed) => {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
    () => modalOpen,
    () => false,
  );

export function useMenuOpen() {
  const wide = useMenuLayout().expanded === 'standard';
  const standard = useSidebar();
  const modal = useModalOpen();
  const open = wide ? standard : modal;
  const setOpen = useCallback((next: boolean) => (wide ? setSidebar(next) : setModal(next)), [wide]);
  return { open, beside: wide && open, setOpen, toggle: () => setOpen(!open) };
}
