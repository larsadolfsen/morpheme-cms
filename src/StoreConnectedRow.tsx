import { useState } from 'react';
import { snackbar } from '../lib/snackbar';
import { ask } from './ask';
import { disconnect } from './storeConnection';
import { Button, LeadingIcon, ListItem, segmentedListClass } from './ui';
import { MorphemeLogo } from './MorphemeLogo';
import { t } from './i18n';

export function StoreConnectedRow({ site, onDisconnected }: { site: string; onDisconnected: () => void }) {
  const [busy, setBusy] = useState(false);
  async function disconnectNow() {
    if (!(await ask(t.apps.disconnectAsk, t.apps.disconnect))) return;
    setBusy(true);
    try {
      await disconnect();
      onDisconnected();
    } catch (e) {
      snackbar({ text: (e as Error).message, error: true });
      setBusy(false);
    }
  }
  return (
    <>
      <ul className={segmentedListClass}>
        <ListItem
          leading={
            <LeadingIcon>
              <MorphemeLogo />
            </LeadingIcon>
          }
          headline={t.apps.connected}
          supporting={site}
        />
      </ul>
      <Button kind="text" disabled={busy} onClick={disconnectNow}>
        {t.apps.disconnect}
      </Button>
    </>
  );
}
