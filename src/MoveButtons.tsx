import { t } from './i18n';
import { IconButton } from './ui';
import { materialIcon } from './icon';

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
      <IconButton
        icon={materialIcon('arrow_upward')}
        label={name ? t.common.moveUpItem(name) : t.common.moveUp}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      />
      <IconButton
        icon={materialIcon('arrow_downward')}
        label={name ? t.common.moveDownItem(name) : t.common.moveDown}
        disabled={index === length - 1}
        onClick={() => onMove(index + 1)}
      />
    </>
  );
}
