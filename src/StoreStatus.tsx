import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { EmptyNote } from './ui';
import type { Env } from './editor/shell/App';
import { StoreConnectNotice } from './StoreConnectNotice';
import { connection, type StoreConnection } from './editor/data/store/storeConnection';
import { t } from './i18n';

export function StoreRound({ children }: { children: (again: () => void) => ReactNode }) {
  const [round, setRound] = useState(0);
  return <Fragment key={round}>{children(() => setRound((r) => r + 1))}</Fragment>;
}

export function useStoreKey(): StoreConnection | null {
  const [key, setKey] = useState<StoreConnection | null>(null);
  useEffect(() => {
    connection().then(setKey, () => {});
  }, []);
  return key;
}

export function useStoreConnected(env: Env): boolean | null {
  const [connected, setConnected] = useState<boolean | null>(null);
  useEffect(() => {
    let on = true;
    env.store.connected().then(
      (yes) => on && setConnected(yes),
      () => on && setConnected(true),
    );
    return () => {
      on = false;
    };
  }, []);
  return connected;
}

export function StoreNotice({
  connected,
  read,
  mayChange,
  again,
}: {
  connected: boolean | null;
  read: unknown;
  mayChange: boolean;
  again: () => void;
}) {
  if (connected === false) return <StoreConnectNotice mayChange={mayChange} onConnected={again} />;
  if (read === null || connected === null) return <EmptyNote busy>{t.apps.loadingStore}</EmptyNote>;
  if (read === 'failed') return <EmptyNote>{t.apps.storeFailed}</EmptyNote>;
  return null;
}
