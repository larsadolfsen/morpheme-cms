import type { ChangeEvent } from 'react';
import Switch from '@theme/ui/Switch';
import { Group } from './ui';
import { t } from './i18n';
import { setOn, useNotificationChoices } from './editor/data/notifications/notificationData';

export default function AppNotificationSwitches({ notifies }: { notifies: { label: string; type?: string }[] }) {
  const { off } = useNotificationChoices();
  return (
    <Group title={t.apps.notifications} text>
      {notifies.map((n) => (
        <Switch
          key={n.type}
          label={n.label}
          icons="both"
          checked={!off.includes(n.type!)}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setOn(n.type!, e.target.checked)}
        />
      ))}
    </Group>
  );
}
