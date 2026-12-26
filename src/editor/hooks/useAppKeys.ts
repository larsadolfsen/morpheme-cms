import { useEffect, useState } from 'react';
import { snackbar } from '../../../lib/snackbar';
import { choose } from '../../ask';
import { t } from '../../i18n';

const ask = (id: string, method: 'GET' | 'DELETE') => fetch(`/api/apps/${id}/keys`, { method, cache: 'no-store' }).catch(() => null);

async function hasKeys(id: string) {
  const res = await ask(id, 'GET');
  if (!res || res.status >= 500) throw new Error(t.apps.keysUnknown);
  return res.ok && ((await res.json()) as { saved: boolean }).saved;
}

async function deleteKeys(id: string) {
  const res = await ask(id, 'DELETE');
  if (res?.status === 409) throw new Error(t.apps.deleteKeysInstalled);
  if (!res?.ok) throw new Error(t.apps.deleteKeysFailed);
}

export function useAppKeys(id: string | undefined, label: string, isInstalled: () => Promise<boolean>) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let on = true;
    setSaved(false);
    if (id)
      hasKeys(id).then(
        (found) => on && setSaved(found),
        (e: Error) => on && snackbar({ text: e.message, error: true }),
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
      await deleteKeys(id);
      setSaved(false);
      snackbar({ text: t.apps.keysDeleted(label) });
    } catch (e) {
      snackbar({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }
  return { saved, busy, remove };
}
