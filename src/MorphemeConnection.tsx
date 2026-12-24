import { StoreConnectedRow } from './StoreConnectedRow';
import { StoreConnectNotice } from './StoreConnectNotice';
import { StoreRound, useStoreKey } from './StoreStatus';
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
    <section className="mo-editor-group">
      <h2 className="mo-typescale-label-large mo-editor-group-title">{t.cms.storeConnection}</h2>
      <div className="mo-editor-inset">{body}</div>
    </section>
  );
}
