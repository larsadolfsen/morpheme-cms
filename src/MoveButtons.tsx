import { t } from './i18n';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';

export function MoveButtons({
  index,
  length,
  onMove,
  name,
}: {
  index: number;
  length: number;
  onMove: (to: number) => void;
  name?: string;
}) {
  return (
    <>
      <Tooltip text={name ? t.common.moveUpItem(name) : t.common.moveUp}>
        <IconButton
          icon={'arrow_upward'}
          label={name ? t.common.moveUpItem(name) : t.common.moveUp}
          disabled={index === 0}
          onClick={() => onMove(index - 1)}
        />
      </Tooltip>
      <Tooltip text={name ? t.common.moveDownItem(name) : t.common.moveDown}>
        <IconButton
          icon={'arrow_downward'}
          label={name ? t.common.moveDownItem(name) : t.common.moveDown}
          disabled={index === length - 1}
          onClick={() => onMove(index + 1)}
        />
      </Tooltip>
    </>
  );
}
