import type { ChangeEvent } from 'react';
import Switch from '@theme/ui/Switch';
import { Group } from './ui';
import { t } from './i18n';

export default function AppEnabledSwitch({
  enabled,
  busy,
  onEnabled,
}: {
  enabled: boolean;
  busy: boolean;
  onEnabled: (on: boolean) => void;
}) {
  return (
    <Group text>
      <Switch
        label={t.apps.enabled}
        icons="both"
        checked={enabled}
        disabled={busy}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onEnabled(e.target.checked)}
      />
    </Group>
  );
}
