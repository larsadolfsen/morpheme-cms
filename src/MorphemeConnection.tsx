import { StoreConnectedRow } from './StoreConnectedRow';
import { StoreConnectNotice } from './StoreConnectNotice';
import { StoreRound, useStoreKey } from './StoreStatus';
import { Group } from './ui';
import { t } from './i18n';

export function MorphemeConnection() {
  return <StoreRound>{(again) => <Connection again={again} />}</StoreRound>;
}

function Connection({ again }: { again: () => void }) {
  const key = useStoreKey();
  if (!key) return null;
  const body = !key.connected ? (
    <StoreConnectNotice mayChange={key.mayChange} onConnected={again} />
  ) : key.by === 'button' && key.mayChange ? (
    <StoreConnectedRow site={key.site} onDisconnected={again} />
  ) : null;
  if (!body) return null;
  return (
    <Group title={t.cms.storeConnection} text>
      {body}
    </Group>
  );
}
