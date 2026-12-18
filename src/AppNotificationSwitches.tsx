import type { ChangeEvent } from 'react';
import { GroupTitle } from './ui';
import Switch from '@theme/ui/Switch';
import { t } from './i18n';
import { setOn, useNotificationChoices } from './notificationData';

export default function AppNotificationSwitches({ notifies }: { notifies: { label: string; type?: string }[] }) {
  const { off } = useNotificationChoices();
  return (
    <section className="mo-editor-group">
      <GroupTitle>{t.apps.notifications}</GroupTitle>
      <div className="mo-editor-stack-250 mo-editor-inset">
        {notifies.map((n) => (
          <Switch
            key={n.type}
            label={n.label}
            icons="both"
            checked={!off.includes(n.type!)}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setOn(n.type!, e.target.checked)}
          />
        ))}
      </div>
    </section>
  );
}
