import { type ReactNode, useState } from 'react';
import { useScrollClearance } from '../hooks/useScrollClearance';
import { inTransition } from '../../../lib/motion';
import { SiteBottomSheet } from '../../themeUi';

export function ActionSheet({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  useScrollClearance('bottom', '.mo-editor-action-sheet');
  const [moved] = useState(inTransition);
  return (
    <SiteBottomSheet
      kind="standard"
      wide="sheet"
      states={['expanded']}
      dragHandle={false}
      label={label}
      liftAboveKeyboard
      className={['mo-editor-action-sheet', moved && 'mo-editor-moved', className].filter(Boolean).join(' ')}
    >
      <div className="mo-editor-form-actions">{children}</div>
    </SiteBottomSheet>
  );
}
