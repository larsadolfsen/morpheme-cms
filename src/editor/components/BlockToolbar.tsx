import Tooltip from '@theme/ui/Tooltip';
import { t } from '../../i18n';
import SelectionBar from '../../SelectionBar';
import { SiteIconButton } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import type { Typed, Typing } from '../page-editor/pageTyping';
import { PageToolbar } from './PageToolbar';

export function BlockToolbar({
  typed: { blocks, chosen },
  frame,
  typing,
}: {
  typed: Pick<Typed, 'blocks' | 'chosen'>;
  frame: HTMLIFrameElement;
  typing: Pick<Typing, 'select' | 'move'>;
}) {
  const beside = useAtLeast('medium');
  const count = blocks.filter(({ selected }) => selected).length;
  return (
    <PageToolbar place={chosen} frame={frame} label={t.text.blocksSelected(count)} docked={!beside}>
      <SelectionBar count={count} onClose={() => typing.select([])}>
        <span className="mo-typescale-label-large">{t.library.selectedCount(count)}</span>
        <Tooltip text={chosen?.up ?? t.common.moveUp}>
          <SiteIconButton icon="arrow_upward" label={t.common.moveUp} disabled={!!chosen?.up} onClick={() => typing.move(-1)} />
        </Tooltip>
        <Tooltip text={chosen?.down ?? t.common.moveDown}>
          <SiteIconButton icon="arrow_downward" label={t.common.moveDown} disabled={!!chosen?.down} onClick={() => typing.move(1)} />
        </Tooltip>
      </SelectionBar>
    </PageToolbar>
  );
}
