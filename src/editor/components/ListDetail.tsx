import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react';
import IconButton from '@theme/ui/IconButton';
import { SupportingText } from '../../ui';
import { t } from '../../i18n';
import { holdPanelOpen } from '../shell/sidePanel';
import { useAtLeast } from '../hooks/useAtLeast';
import { SheetBody } from './SheetBody';

export function useTwoPanes() {
  const twoPanes = useAtLeast('expanded');
  useLayoutEffect(() => (twoPanes ? holdPanelOpen() : undefined), [twoPanes]);
  return twoPanes;
}

export function ListDetail({
  list,
  twoPanes,
  page = false,
  headline,
  empty,
  onClose,
  children,
}: {
  list: ReactNode;
  twoPanes: boolean;
  page?: boolean;
  headline?: string;
  empty: string;
  onClose?: () => void;
  children?: ReactNode;
}) {
  const id = useId();
  const pane = useRef<HTMLElement>(null);
  const lastInList = useRef<HTMLElement>(null);
  const chosen = headline !== undefined;
  const remember = (e: SyntheticEvent<HTMLElement>) => {
    lastInList.current = (e.target as HTMLElement).closest<HTMLElement>('button, a, input');
  };
  const close = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    onClose?.();
    lastInList.current?.focus();
  };
  const closeOnEscape = (e: KeyboardEvent<HTMLElement>) => {
    const target = e.target as Element;
    if (e.key !== 'Escape' || e.defaultPrevented || !twoPanes || !chosen) return;
    if (!pane.current?.contains(target) || target.closest('dialog')) return;
    e.preventDefault();
    close();
  };
  useEffect(() => {
    if (chosen && twoPanes) pane.current?.focus({ preventScroll: true });
  }, [chosen]);
  return (
    <div className="mo-editor-split" onKeyDown={closeOnEscape}>
      <div hidden={page} className="mo-fill" onFocus={remember} onClickCapture={remember}>
        {list}
      </div>
      {(twoPanes || page) && (
        <section
          ref={pane}
          tabIndex={-1}
          aria-labelledby={page ? undefined : id}
          className={page ? undefined : 'mo-fill mo-stack mo-editor-selection-pane'}
        >
          {!page && (
            <div className="mo-row">
              <h2 id={id} className="mo-fill mo-typescale-title-large">
                {headline ?? t.common.details}
              </h2>
              {chosen && <IconButton icon="close" label={t.common.close} onClick={close} />}
            </div>
          )}
          <SheetBody inPane>{chosen ? children : <SupportingText medium>{empty}</SupportingText>}</SheetBody>
        </section>
      )}
    </div>
  );
}
