import type { ChangeEvent } from 'react';
import Switch from '@theme/ui/Switch';
import { t } from './i18n';
import { setOn, useNotificationChoices } from './editor/data/notifications/notificationData';

export default function AppNotificationSwitches({ notifies }: { notifies: { label: string; type?: string }[] }) {
  const { off } = useNotificationChoices();
  return (
    <section className="mo-editor-group">
      <h2 className="mo-typescale-label-large mo-editor-group-title">{t.apps.notifications}</h2>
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
