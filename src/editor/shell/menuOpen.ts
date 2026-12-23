import { useCallback, useSyncExternalStore } from 'react';
import { setSidebar, useSidebar } from '../data/settings/sidebar';
import { drawerShown } from './drawerYield.mjs';
import { setDrawerReopened, useDrawerReopened, usePanelOpen } from './sidePanel';
import { useAtLeast } from '../hooks/useAtLeast';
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
  const panel = usePanelOpen();
  const large = useAtLeast('large');
  const reopened = useDrawerReopened();
  const open = wide ? drawerShown(standard, panel, large, reopened) : modal;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!wide) return setModal(next);
      if (next && panel && !large) return setDrawerReopened(true);
      setDrawerReopened(false);
      setSidebar(next);
    },
    [wide, panel, large],
  );
  return { open, setOpen, toggle: () => setOpen(!open) };
}
