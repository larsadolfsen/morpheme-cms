import type { ChangeEvent } from 'react';
import Switch from '@theme/ui/Switch';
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
      <Switch
        label={t.apps.enabled}
        icons="both"
        checked={enabled}
        disabled={busy}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onEnabled(e.target.checked)}
      />
    </div>
  );
}
