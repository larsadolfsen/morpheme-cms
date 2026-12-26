import { useEffect, useState } from 'react';
import { snackbar } from '../../../lib/snackbar';
import { choose } from '../../ask';
import { t } from '../../i18n';

async function call(id: string, method: 'GET' | 'DELETE') {
  const res = await fetch(`/api/apps/${id}/keys`, { method, cache: 'no-store' }).catch(() => null);
  if (res?.status === 409) throw new Error(t.apps.deleteKeysInstalled);
  if (!res?.ok) throw new Error(t.apps.deleteKeysFailed);
  return ((await res.json()) as { saved: boolean }).saved;
}

export function useAppKeys(id: string | undefined, label: string, isInstalled: () => Promise<boolean>) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let on = true;
    setSaved(false);
    if (id)
      call(id, 'GET').then(
        (found) => on && setSaved(found),
        () => {},
      );
    return () => {
      on = false;
    };
  }, [id]);

  async function remove() {
    const sure = await choose({
      title: t.apps.deleteKeysTitle(label),
      text: t.apps.deleteKeysText,
      choices: [{ value: 'delete', label: t.apps.deleteKeys }],
    });
    if (!sure || !id) return;
    setBusy(true);
    try {
      if (await isInstalled()) throw new Error(t.apps.deleteKeysInstalled);
      setSaved(await call(id, 'DELETE'));
      snackbar({ text: t.apps.keysDeleted(label) });
    } catch (e) {
      snackbar({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }
  return { saved, busy, remove };
}
