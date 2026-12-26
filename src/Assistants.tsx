import { useCallback, useEffect, useState } from 'react';
import Screen from './editor/shell/Screen';
import { ask } from './ask';
import { assistants, disconnect, type Assistants as State, type Connection } from './editor/data/store/assistantList';
import { lastUsedOf } from './editor/data/store/assistantsCall';
import { backFrom } from './editor/data/settings/site';
import { EmptyNote, Group, segmentedListClass, ProblemNote, SupportingText } from './ui';
import Button from '@theme/ui/Button';
import { locale, t } from './i18n';
import { timeZone } from './when';
import { snackbar } from '../lib/snackbar';
import { ListItem } from '@theme/ui/List';

export const ASSISTANTS_ROUTE = 'assistants';

const when = (at: Date) => new Intl.DateTimeFormat(locale, { timeZone, dateStyle: 'medium', timeStyle: 'short' }).format(at);

export default function Assistants() {
  const [state, setState] = useState<State | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setState(await assistants());
      setProblem(null);
    } catch (e) {
      setProblem((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function copy(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      snackbar({ text: t.assistants.copied });
    } catch {}
  }

  async function end(c: Connection) {
    if (!(await ask(t.assistants.disconnectAsk(c.name), t.assistants.disconnect))) return;
    setBusy(c.id);
    try {
      setState(await disconnect(c.id));
    } catch (e) {
      snackbar({ text: (e as Error).message, error: true });
    }
    setBusy(null);
  }

  return (
    <Screen title={t.common.parts.assistants} back={backFrom(ASSISTANTS_ROUTE)}>
      <SupportingText className="mo-editor-group-inset">{t.assistants.intro}</SupportingText>
      {problem && !state && (
        <div className="mo-editor-settings-inset">
          <ProblemNote alert>{problem}</ProblemNote>
        </div>
      )}
      {!state && !problem && <EmptyNote busy>{t.assistants.loading}</EmptyNote>}
      {state && !state.ready && (
        <div className="mo-editor-group-inset">
          <ProblemNote>{t.assistants.notReady}</ProblemNote>
        </div>
      )}
      {state?.ready && (
        <section className="mo-editor-settings-section">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.assistants.connectTitle}</h2>
          <div className="mo-editor-settings-inset">
            <SupportingText>{t.assistants.connectText}</SupportingText>
            <ul className={segmentedListClass}>
              <ListItem
                headline={<code aria-label={t.assistants.address}>{state.address}</code>}
                truncate
                actions={
                  <Button kind="text" icon="content_copy" onClick={() => copy(state.address)}>
                    {t.assistants.copy}
                  </Button>
                }
              />
            </ul>
          </div>
        </section>
      )}
      {state && (
        <section className="mo-editor-settings-section">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.assistants.connectedTitle}</h2>
          {state.connections.length === 0 ? (
            <EmptyNote>{t.assistants.none}</EmptyNote>
          ) : (
            <Group>
              {state.connections.map((c) => {
                const used = lastUsedOf(c);
                return (
                  <ListItem
                    key={c.id}
                    leadingIcon="forum"
                    headline={c.name}
                    supporting={`${t.assistants.by(c.login)} · ${used ? t.assistants.lastUsed(when(used)) : t.assistants.neverUsed}`}
                    actions={
                      state.mayChange && (
                        <Button kind="text" disabled={busy === c.id} onClick={() => end(c)}>
                          {t.assistants.disconnect}
                        </Button>
                      )
                    }
                  />
                );
              })}
            </Group>
          )}
        </section>
      )}
    </Screen>
  );
}
