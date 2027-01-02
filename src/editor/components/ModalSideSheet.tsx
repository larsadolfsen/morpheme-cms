import { useEffect, useId, type ReactNode, type RefObject } from 'react';
import { t } from '../../i18n';
import { SiteSideSheet, siteSideSheet, siteSideSheetDialogClass } from '../../themeUi';
import { SheetBody } from './SheetBody';

/** A side sheet over the page, open as long as it is drawn. `dialog` gets its element, to close it before it goes. */
export function ModalSideSheet({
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
  useEffect(() => {
    const beforeClose = () => {
      onClose();
      return false;
    };
    siteSideSheet(dialog.current!, { beforeClose }).open();
  }, [dialog, onClose]);
  return (
    <dialog ref={dialog} className={siteSideSheetDialogClass} aria-labelledby={headlineId}>
      <SiteSideSheet kind="modal" headline={headline} headlineId={headlineId} closeLabel={t.common.close}>
        <SheetBody inPane>{children}</SheetBody>
      </SiteSideSheet>
    </dialog>
  );
}
