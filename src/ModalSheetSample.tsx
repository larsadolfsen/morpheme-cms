import { useEffect, useRef } from 'react';
import { SiteBottomSheet, SiteButton, siteBottomSheet, siteBottomSheetClass } from './themeUi';
import { SheetBody } from './editor/components/SheetBody';
import { t } from './i18n';

const say = t.parts.screens.containment;

export default function ModalSheetSample({
  startAt,
  wide,
  label,
}: {
  startAt?: 'half' | 'full';
  wide?: 'dialog' | 'side-sheet' | 'sheet';
  label?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const controls = useRef<ReturnType<typeof siteBottomSheet>>(undefined);
  useEffect(() => {
    if (dialog.current) controls.current = siteBottomSheet(dialog.current);
  }, []);
  return (
    <>
      <SiteButton onClick={() => controls.current?.open()}>{label ?? say.openSheet}</SiteButton>
      <dialog ref={dialog} className={siteBottomSheetClass} aria-label={say.heading}>
        <SiteBottomSheet
          startAt={startAt}
          wide={wide}
          headline={say.heading}
          supportingText={say.sheetText}
          dragHandleLabel={say.dragHandle}
          closeLabel={say.close}
          footer={say.footer}
        >
          <SheetBody>
            {say.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </SheetBody>
        </SiteBottomSheet>
      </dialog>
    </>
  );
}
