import { useEffect, useState } from 'react';
import { ListItem } from '@theme/ui/List';
import type { SavedFailure } from '../lib/gateway/failures.mjs';
import { Group } from './ui';
import { t } from './i18n';
import { when } from './when';

const headline = ({ contract, operation, host }: SavedFailure) =>
  host ? t.apps.failedCall(host) : (t.apps.failedWork[`${contract} ${operation}`] ?? `${contract} ${operation}`);

export default function AppFailures({ id }: { id: string }) {
  const [failures, setFailures] = useState<SavedFailure[]>([]);
  useEffect(() => {
    let live = true;
    fetch(`/api/apps/${id}/failures`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((list: SavedFailure[]) => live && setFailures(list))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [id]);
  if (!failures.length) return null;
  return (
    <Group title={t.apps.failuresTitle}>
      {failures.map((failure) => (
        <ListItem
          key={[failure.contract, failure.operation, failure.host, failure.result].join(' ')}
          leadingIcon="error"
          headline={headline(failure)}
          supporting={t.apps.failedLast(t.apps.failedResults[failure.result], when(new Date(failure.startTime)))}
        />
      ))}
    </Group>
  );
}
