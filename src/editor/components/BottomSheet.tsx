import { type DialogHTMLAttributes, type Ref, useCallback } from 'react';
import {
  siteBottomSheetFullClass,
  siteBottomSheetFitClass,
  siteFollowKeyboard,
  siteBottomSheetContainerClass,
  siteModalSheetSize,
  siteSheetLeft,
} from '../../themeUi';

function sized(sheet: HTMLDialogElement) {
  let size: ReturnType<typeof siteModalSheetSize> | undefined;
  const close = () => sheet.querySelector<HTMLElement>('[data-bottom-sheet-close]')?.click();
  const openChanged = new MutationObserver(() => {
    if (sheet.open) return (size ??= siteModalSheetSize(sheet, sheet.firstElementChild as HTMLElement, close)).open();
    void siteSheetLeft(sheet).then(() => !sheet.open && size?.reset());
  });
  openChanged.observe(sheet, { attributeFilter: ['open'] });
  return () => {
    openChanged.disconnect();
    size?.stop();
  };
}

export function BottomSheet({
  ref,
  full,
  panel,
  className,
  children,
  ...rest
}: DialogHTMLAttributes<HTMLDialogElement> & { ref?: Ref<HTMLDialogElement>; full?: boolean; panel?: boolean }) {
  const sheet = full ? siteBottomSheetFullClass : siteBottomSheetFitClass;
  const own = useCallback(
    (el: HTMLDialogElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      const stops = el ? [siteFollowKeyboard(el), sized(el)] : [];
      return () => {
        for (const stop of stops) stop();
        if (typeof ref === 'function') ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  return (
    <dialog
      ref={own}
      className={[sheet, 'mo-editor-sheet', 'mo-editor-sheet-phone', panel && 'mo-editor-side-panel', className].filter(Boolean).join(' ')}
      {...rest}
    >
      <div className={siteBottomSheetContainerClass()} data-wide={panel ? 'side-sheet' : undefined}>
        {children}
      </div>
    </dialog>
  );
}
