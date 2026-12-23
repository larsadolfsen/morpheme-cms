import type { ReactNode } from 'react';
import { SiteDivider, SiteButton } from '../../themeUi';
import { t } from '../../i18n';

export function SheetActions({
  onCancel,
  onDone,
  done,
  cancel,
  disabled,
  start,
}: {
  onCancel: () => void;
  onDone: () => void;
  done: string;
  cancel?: string;
  disabled?: boolean;
  start?: ReactNode;
}) {
  return (
    <div className="mo-keep">
      <SiteDivider />
      <div className="mo-row mo-editor-sheet-actions">
        {start}
        <SiteButton kind="outlined" className="mo-editor-push-end" onClick={onCancel}>
          {cancel ?? t.common.cancel}
        </SiteButton>
        <SiteButton disabled={disabled} onClick={onDone}>
          {done}
        </SiteButton>
      </div>
    </div>
  );
}
