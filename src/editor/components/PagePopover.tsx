import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import Tooltip from '@theme/ui/Tooltip';
import { t } from '../../i18n';
import { SiteDialog, SiteIconButton } from '../../themeUi';
import { useBeside, type Place } from '../hooks/useBeside';

const inDialog = (target: EventTarget | null) => !!(target as Element).closest('dialog');

/** The fields of a part of the page, in a dialog beside it that leaves the page in use. */
export function PagePopover({
  place,
  frame,
  title,
  onClose,
  children,
}: {
  place: Place;
  frame: HTMLIFrameElement;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const headline = useId();
  const { part, shown } = useBeside(place, frame, 'below');
  const [focusVisible] = useState(() => !!document.activeElement?.matches(':focus-visible'));
  useEffect(() => {
    part.current?.querySelector('button')?.focus({ preventScroll: true, focusVisible });
    const onDown = ({ target }: PointerEvent) => {
      if (!part.current?.contains(target as Node) && !inDialog(target)) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);
  if (!shown) return null;
  return (
    <SiteDialog
      ref={part}
      role="alertdialog"
      aria-labelledby={headline}
      headline={title}
      headlineId={headline}
      close={
        <Tooltip text={t.common.close} className="mo-dialog__close">
          <SiteIconButton icon="close" label={t.common.close} onClick={onClose} />
        </Tooltip>
      }
      style={{
        position: 'absolute',
        margin: 'var(--mo-ref-space-200)',
        inlineSize: 'max-content',
        maxInlineSize: 'calc(100% - 2 * var(--mo-ref-space-200))',
        maxBlockSize: 'calc(100% - 2 * var(--mo-ref-space-200))',
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== 'Escape' || inDialog(e.target)) return;
        e.preventDefault();
        onClose();
      }}
    >
      <div className="mo-editor-fields">{children}</div>
    </SiteDialog>
  );
}
