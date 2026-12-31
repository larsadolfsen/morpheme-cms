import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react';
import { SiteSideSheet } from '../../themeUi';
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
  const split = useRef<HTMLDivElement>(null);
  const lastInList = useRef<HTMLElement>(null);
  const chosen = headline !== undefined;
  const paneOf = () => split.current?.querySelector<HTMLElement>(':scope > aside');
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
    if (!paneOf()?.contains(target) || target.closest('dialog')) return;
    e.preventDefault();
    close();
  };
  useEffect(() => paneOf()?.setAttribute('tabindex', '-1'), [twoPanes, page]);
  useEffect(() => {
    if (chosen && twoPanes) paneOf()?.focus({ preventScroll: true });
  }, [chosen]);
  return (
    <div ref={split} className="mo-editor-split" data-page={page || undefined} onKeyDown={closeOnEscape}>
      <div hidden={page} className="mo-fill" onFocus={remember} onClickCapture={remember}>
        {list}
      </div>
      {(twoPanes || page) && (
        <SiteSideSheet
          headline={headline ?? t.common.details}
          headlineId={`${id}-headline`}
          closeLabel={chosen ? t.common.close : undefined}
          onClose={close}
          className="mo-editor-selection-pane"
        >
          <SheetBody inPane>{chosen ? children : <SupportingText medium>{empty}</SupportingText>}</SheetBody>
        </SiteSideSheet>
      )}
    </div>
  );
}
