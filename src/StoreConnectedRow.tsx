import { useState } from 'react';
import { snackbar } from '../lib/snackbar';
import { ask } from './ask';
import { disconnect } from './editor/data/store/storeConnection';
import { segmentedListClass } from './ui';
import Button from '@theme/ui/Button';
import { MorphemeLogo } from './editor/shell/MorphemeLogo';
import { t } from './i18n';
import { ListItem } from '@theme/ui/List';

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
        <ListItem leadingIcon={<MorphemeLogo />} headline={t.apps.connected} supporting={site} />
      </ul>
      <div>
        <Button kind="text" disabled={busy} onClick={disconnectNow}>
          {t.apps.disconnect}
        </Button>
      </div>
    </>
  );
}
