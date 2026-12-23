import { useState } from 'react';
import { snackbar } from '../lib/snackbar';
import { connect } from './editor/data/store/storeConnection';
import { EmptyNote, Notice } from './ui';
import Button from '@theme/ui/Button';
import { t } from './i18n';

export function StoreConnectNotice({ mayChange, onConnected }: { mayChange: boolean; onConnected: () => void }) {
  const [busy, setBusy] = useState(false);
  if (!mayChange) return <EmptyNote>{t.apps.noStore}</EmptyNote>;
  async function connectNow() {
    setBusy(true);
    try {
      await connect();
      onConnected();
    } catch (e) {
      snackbar({ text: (e as Error).message, error: true });
      setBusy(false);
    }
  }
  return (
    <Notice
      title={t.apps.connectTitle}
      action={
        <Button disabled={busy} onClick={connectNow}>
          {t.apps.connect}
        </Button>
      }
    >
      {t.apps.connectText}
    </Notice>
  );
}
