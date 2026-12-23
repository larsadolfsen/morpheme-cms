import { useEffect, useId, useRef } from 'react';
import { siteStandardSideSheet } from '../../themeUi';
import { t } from '../../i18n';

export function useStandardSideSheet<T>(value: T | null, close: () => void, present: boolean) {
  const id = useId();
  const kept = useRef(value);
  if (value !== null) kept.current = value;
  const closing = useRef(close);
  closing.current = close;
  const bound = useRef<{ sheet: HTMLElement; controls: ReturnType<typeof siteStandardSideSheet> }>(undefined);
  const open = value !== null;
  useEffect(() => {
    const sheet = document.getElementById(id);
    if (!sheet) {
      bound.current = undefined;
      return;
    }
    if (bound.current?.sheet !== sheet)
      bound.current = { sheet, controls: siteStandardSideSheet(sheet, { beforeClose: () => (closing.current(), false) }) };
    if (open) bound.current.controls.open(document.activeElement instanceof HTMLElement ? document.activeElement : undefined);
    else bound.current.controls.close();
  }, [id, open, present]);
  return {
    sheetProps: { id, headlineId: `${id}-headline`, hidden: !open, closeLabel: t.common.close, className: 'mo-editor-selection-pane' },
    shown: kept.current,
  };
}
