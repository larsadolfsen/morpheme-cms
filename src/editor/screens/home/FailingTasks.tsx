import { useEffect, useState } from 'react';
import type { FailingApp } from '../../../../lib/gateway/tasks.mjs';
import { siteText, t } from '../../../i18n';
import { when } from '../../../when';
import { appHref } from '../../../AppList';
import { apps } from '../../data/settings/site';
import type { Env } from '../../shell/App';
import { Notice, segmentedListClass } from '../../../ui';
import { ListItem } from '@theme/ui/List';

const ROUTE = '/api/apps/failing-tasks';

type Failing = { until: string | null; apps: FailingApp[] };

export function FailingTasks({ env }: { env: Env }) {
  const [failing, setFailing] = useState<Failing | null>(null);
  useEffect(() => {
    let live = true;
    fetch(ROUTE, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((answer: Failing | null) => live && setFailing(answer))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!failing?.apps.length) return null;
  const hide = async () => {
    try {
      const res = await fetch(ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ until: failing.until }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setFailing(null);
    } catch (e) {
      env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    }
  };
  return (
    <Notice title={t.dashboard.failingTitle} onClose={hide}>
      <ul className={segmentedListClass}>
        {failing.apps.flatMap(({ app: id, tasks, name, startTime }) => {
          const app = apps.find((one) => one.id === id);
          return app ? (
            <ListItem
              key={id}
              href={appHref(app)}
              headline={siteText(app.label)}
              supporting={t.dashboard.failingTask(name, tasks - 1, when(new Date(startTime)))}
            />
          ) : (
            []
          );
        })}
      </ul>
      <p>{t.dashboard.failingText}</p>
    </Notice>
  );
}
