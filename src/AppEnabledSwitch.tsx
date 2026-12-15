import { SwitchRow } from './ui';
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
    <div className="mo-editor-group mo-editor-inset">
      <SwitchRow label={t.apps.enabled} selected={enabled} disabled={busy} onChange={onEnabled} />
    </div>
  );
}
