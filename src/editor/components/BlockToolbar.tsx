import { useEffect, useState, type MouseEvent } from 'react';
import { Menu, MenuItem } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import { ask } from '../../ask';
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
  typing: Pick<Typing, 'select' | 'move' | 'duplicate' | 'remove'>;
}) {
  const beside = useAtLeast('medium');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const page = frame.contentDocument!;
    const close = () => setMenu(null);
    page.addEventListener('pointerdown', close);
    return () => page.removeEventListener('pointerdown', close);
  }, [frame]);
  const count = blocks.filter(({ selected }) => selected).length;
  const { removed = [], kept = [], canDuplicate } = chosen ?? {};
  const remove = async () => {
    if (await ask(t.text.removeBlocks(removed.length, removed, kept), t.common.remove)) typing.remove();
  };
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
        {(canDuplicate || removed.length > 0) && (
          <Tooltip text={t.text.more}>
            <SiteIconButton
              icon="more_vert"
              label={t.text.more}
              aria-haspopup="menu"
              aria-expanded={!!menu}
              onMouseDown={(e: MouseEvent) => e.stopPropagation()}
              onClick={(e: MouseEvent<HTMLElement>) => setMenu(menu ? null : e.currentTarget)}
            />
          </Tooltip>
        )}
        <Menu anchor={menu} label={t.text.more} onClose={() => setMenu(null)}>
          {canDuplicate && (
            <MenuItem icon="content_copy" onClick={() => void typing.duplicate()}>
              {t.text.duplicateBlock}
            </MenuItem>
          )}
          {removed.length > 0 && (
            <MenuItem icon="delete" onClick={() => void remove()}>
              {t.common.remove}
            </MenuItem>
          )}
        </Menu>
      </SelectionBar>
    </PageToolbar>
  );
}
