import { GroupTitle, SwitchRow } from './ui';
import { t } from './i18n';
import { setOn, useNotificationChoices } from './notificationData';

export default function AppNotificationSwitches({ notifies }: { notifies: { label: string; type?: string }[] }) {
  const { off } = useNotificationChoices();
  return (
    <section className="mo-editor-group">
      <GroupTitle>{t.apps.notifications}</GroupTitle>
      <div className="mo-editor-stack-250 mo-editor-inset">
        {notifies.map((n) => (
          <SwitchRow key={n.type} label={n.label} selected={!off.includes(n.type!)} onChange={(yes) => setOn(n.type!, yes)} />
        ))}
      </div>
    </section>
  );
}
