import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { snackbar } from '../lib/snackbar';
import { ask } from './ask';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import type { SiteApp } from './apps';
import type { Field } from './schema';
import { t } from './i18n';

type State = 'loading' | 'set' | 'notSet' | 'noDatabase' | 'noVault' | 'forbidden' | 'unavailable';

async function stateOf(res: Response): Promise<State> {
  const { set, error } = (await res.json().catch(() => ({}))) as { set?: boolean; error?: string };
  if (res.ok && typeof set === 'boolean') return set ? 'set' : 'notSet';
  if (error === 'no database') return 'noDatabase';
  if (error === 'no vault key') return 'noVault';
  return res.status === 403 ? 'forbidden' : 'unavailable';
}

const said: Record<State, string> = {
  loading: t.apps.keyLoading,
  set: t.apps.keySet,
  notSet: t.apps.keyNotSet,
  noDatabase: t.apps.keyNoDatabase,
  noVault: t.apps.keyNoVault,
  forbidden: t.apps.keyForbidden,
  unavailable: t.apps.keyUnavailable,
};

function AppKey({ app, field }: { app: SiteApp; field: Field }) {
  const [state, setState] = useState<State>('loading');
  const [value, setValue] = useState('');
  const [problem, setProblem] = useState<string>();
  const [busy, setBusy] = useState(false);
  const address = `/api/apps/${app.id}/secrets/${field.name}`;
  const load = useCallback(async () => {
    try {
      setState(await stateOf(await fetch(address, { cache: 'no-store' })));
    } catch {
      setState('unavailable');
    }
  }, [address]);
  useEffect(() => void load(), [load]);
  const open = state === 'set' || state === 'notSet';

  async function call(init: RequestInit, failed = t.apps.keyFailed) {
    setBusy(true);
    setProblem(undefined);
    try {
      const res = await fetch(address, { cache: 'no-store', ...init });
      if (res.status === 400) return setProblem(t.apps.keyWrong);
      if (!res.ok) throw new Error(failed);
      setState(await stateOf(res));
      setValue('');
    } catch {
      snackbar({ text: failed, error: true });
    } finally {
      setBusy(false);
    }
  }
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (value.trim()) void call({ method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ value }) });
  };
  const remove = async () => {
    if (await ask(t.apps.keyRemoveAsk(field.label), t.apps.keyRemove)) await call({ method: 'DELETE' }, t.apps.keyRemoveFailed);
  };

  return (
    <form className="mo-editor-key-form" onSubmit={save}>
      <TextField
        label={field.label}
        type="password"
        name={field.name}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={2000}
        passwordLabel={t.apps.keyShow}
        supporting={open && field.hint ? `${said[state]} · ${field.hint}` : said[state]}
        error={problem}
        disabled={!open}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value)}
      />
      {open && (
        <div className="mo-editor-form-actions">
          {state === 'set' && (
            <Button kind="text" disabled={busy} onClick={remove}>
              {t.apps.keyRemove}
            </Button>
          )}
          <Button kind="text" type="submit" disabled={busy || !value.trim()}>
            {t.apps.keySave}
          </Button>
        </div>
      )}
    </form>
  );
}

export default function AppKeys({ app, fields }: { app: SiteApp; fields: Field[] }) {
  return (
    <section className="mo-editor-group">
      <h2 className="mo-typescale-label-large mo-editor-group-title">{t.apps.keys}</h2>
      <div className="mo-editor-stack-250 mo-editor-inset">
        {fields.map((field) => (
          <AppKey key={`${app.id}/${field.name}`} app={app} field={field} />
        ))}
      </div>
    </section>
  );
}
