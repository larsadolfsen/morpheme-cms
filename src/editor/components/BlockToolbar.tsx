import { useCallback, useState, type MouseEvent } from 'react';
import { Menu, MenuGroup, MenuItem } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import { ask } from '../../ask';
import { t } from '../../i18n';
import SelectionBar from '../../SelectionBar';
import { SiteIconButton } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import { usePageEvent } from '../hooks/usePageEvent';
import type { Typed, Typing } from '../page-editor/pageTyping';
import { PageToolbar } from './PageToolbar';

export function BlockToolbar({
  typed: { blocks, chosen, dragging },
  frame,
  typing,
}: {
  typed: Pick<Typed, 'blocks' | 'chosen' | 'dragging'>;
  frame: HTMLIFrameElement;
  typing: Pick<Typing, 'select' | 'move' | 'handle' | 'copy' | 'canPaste' | 'paste' | 'duplicate' | 'remove'>;
}) {
  const beside = useAtLeast('medium');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  usePageEvent(frame, 'pointerdown', closeMenu);
  const names = blocks.flatMap(({ name, selected }) => (selected ? [name] : []));
  const count = names.length;
  const drag = count === 1 ? t.text.dragBlock(names[0]) : t.text.dragBlocks(count);
  const { removed = [], kept = [], canCopy, canCut, canDuplicate } = chosen ?? {};
  const remove = async () => {
    if (await ask(t.text.removeBlocks(removed.length, removed, kept), t.common.remove)) typing.remove();
  };
  return (
    <PageToolbar place={chosen} frame={frame} label={t.text.blocksSelected(count)} docked={!beside} hidden={dragging}>
      <SelectionBar count={count} onClose={() => typing.select([])}>
        <span className="mo-typescale-label-large">{t.library.selectedCount(count)}</span>
        {matchMedia('(pointer: fine)').matches && (
          <Tooltip text={chosen?.stuck ?? drag}>
            <SiteIconButton ref={typing.handle} icon="drag_indicator" label={drag} disabled={!!chosen?.stuck} />
          </Tooltip>
        )}
        <Tooltip text={chosen?.up ?? t.common.moveUp}>
          <SiteIconButton icon="arrow_upward" label={t.common.moveUp} disabled={!!chosen?.up} onClick={() => typing.move(-1)} />
        </Tooltip>
        <Tooltip text={chosen?.down ?? t.common.moveDown}>
          <SiteIconButton icon="arrow_downward" label={t.common.moveDown} disabled={!!chosen?.down} onClick={() => typing.move(1)} />
        </Tooltip>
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
        <Menu anchor={menu} label={t.text.more} onClose={closeMenu}>
          <MenuGroup>
            <MenuItem icon="content_cut" disabled={!canCut} onClick={() => void typing.copy(true)}>
              {t.text.cutBlocks}
            </MenuItem>
            <MenuItem icon="content_copy" disabled={!canCopy} onClick={() => void typing.copy()}>
              {t.text.copyBlocks}
            </MenuItem>
            <MenuItem icon="content_paste" disabled={!menu || !typing.canPaste()} onClick={() => void typing.paste()}>
              {t.text.pasteBlocks}
            </MenuItem>
            <MenuItem icon="library_add" disabled={!canDuplicate} onClick={() => void typing.duplicate()}>
              {t.text.duplicateBlock}
            </MenuItem>
          </MenuGroup>
          <MenuGroup>
            <MenuItem icon="delete" disabled={!removed.length} onClick={() => void remove()}>
              {t.common.remove}
            </MenuItem>
          </MenuGroup>
        </Menu>
      </SelectionBar>
    </PageToolbar>
  );
}
