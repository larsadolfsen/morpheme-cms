import type { ChangeEvent, ReactNode } from 'react';
import { useAtLeast } from './editor/hooks/useAtLeast';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import Checkbox from '@theme/ui/Checkbox';
import { t } from './i18n';

export default function SelectionBar({
  count,
  onClose,
  total,
  onSelectAll,
  kind = 'icons',
  children,
}: {
  count: number;
  onClose: () => void;
  total?: number;
  onSelectAll?: (all: boolean) => void;
  kind?: 'icons' | 'buttons' | 'actions';
  children?: ReactNode;
}) {
  const medium = useAtLeast('medium');
  return (
    <>
      <span className="mo-visually-hidden" role="status" aria-live="polite">
        {t.library.selectedCount(count)}
      </span>
      {kind === 'actions' ? (
        children
      ) : kind === 'icons' ? (
        <>
          <Tooltip text={t.library.closeSelection}>
            <IconButton icon="close" label={t.library.closeSelection} onClick={onClose} />
          </Tooltip>
          {onSelectAll && total ? (
            <Checkbox
              label={t.library.selectAll}
              hideLabel={!medium}
              checked={count >= total}
              indeterminate={count > 0 && count < total}
              onChange={(e: ChangeEvent<HTMLInputElement>) => onSelectAll(e.target.checked)}
            />
          ) : null}
          {children}
        </>
      ) : (
        <>
          {children}
          <Button kind="text" icon="close" onClick={onClose}>
            {t.library.cancelSelection}
          </Button>
        </>
      )}
    </>
  );
}
