import { useEffect, useId, type ReactNode, type RefObject } from 'react';
import { t } from '../../i18n';
import { SiteDialog, siteDialogModalClass } from '../../themeUi';
import { SheetBody } from './SheetBody';

/** A full-screen dialog, open as long as it is drawn. `dialog` gets its element, to close it before it goes. */
export function FullScreenDialog({
  dialog,
  headline,
  onClose,
  children,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  headline: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const headlineId = useId();
  useEffect(() => dialog.current!.showModal(), [dialog]);
  return (
    <dialog
      ref={dialog}
      className={siteDialogModalClass}
      aria-labelledby={headlineId}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => (e.target as Element).closest('[data-dialog-close]') && onClose()}
    >
      <SiteDialog kind="full-screen" headline={headline} headlineId={headlineId} closeLabel={t.common.close}>
        <SheetBody inPane>{children}</SheetBody>
      </SiteDialog>
    </dialog>
  );
}
