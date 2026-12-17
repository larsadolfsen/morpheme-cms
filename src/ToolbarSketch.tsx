import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import Screen from './Screen';
import { SiteChip, SiteIconButton, SiteList, SiteListItem, SiteToolbar } from './themeUi';
import { Menu, MenuItem, ToolbarButton } from './ui';
import { materialIcon } from './icon';
import { dragSteps } from './blockDrag.mjs';
import { canPress, edgeScroll, movedAway } from '@theme/ui/longPressRules.mjs';
import { announce } from '../lib/announce';
import LinkCards from '@theme/blocks/cards/LinkCards';
import Rows from '@theme/blocks/list/Rows';
import { t } from './i18n';

const say = t.parts.screens.toolbarSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };

type Item = { id: string; name: string; text: string; icon: string };
type Block = { id: string; name: string; kind: 'cards' | 'list' | 'text' | 'heading'; items: Item[]; text?: string };
type Selection = { kind: 'block'; block: string } | { kind: 'item'; block: string; item: string } | null;

const start: Block[] = [
  { id: 'title', name: say.blocks.heading, kind: 'heading', items: [], text: say.heading },
  { id: 'intro', name: say.blocks.paragraph, kind: 'text', items: [], text: say.paragraph },
  {
    id: 'services',
    name: say.blocks.services,
    kind: 'cards',
    items: say.items.services.map(([name, icon]) => ({ id: name, name, icon, text: say.itemText })),
  },
  {
    id: 'hours',
    name: say.blocks.hours,
    kind: 'list',
    items: say.items.hours.map(([name, text]) => ({ id: name, name, icon: 'schedule', text })),
  },
  { id: 'outro', name: say.blocks.paragraph, kind: 'text', items: [], text: say.paragraphAfter },
];

const none = () => undefined;

function moved<T extends { id: string }>(list: T[], id: string, steps: number) {
  const from = list.findIndex((x) => x.id === id);
  const to = Math.max(0, Math.min(list.length - 1, from + steps));
  if (from < 0 || to === from) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

function scrollerOf(el: HTMLElement | undefined) {
  for (let box = el?.parentElement; box && box !== document.body; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  return null;
}

const scrolled = (box: HTMLElement | null) => (box?.scrollTop ?? 0) + window.scrollY;

type Run = {
  id: string;
  pointer: number;
  x: number;
  y: number;
  startY: number;
  scroll: number;
  lifted: boolean;
  frame: number;
  timer: number;
  hold: boolean;
  target: HTMLElement;
  onLift?: () => void;
};

function useReorder(ids: string[], onMove: (id: string, steps: number) => void) {
  const parts = useRef(new Map<string, HTMLElement>());
  const run = useRef<Run | null>(null);
  const after = useRef(false);
  const block = useRef<((e: TouchEvent) => void) | null>(null);
  const [lifted, setLifted] = useState<{ id: string; dy: number; steps: number } | null>(null);
  const plan = (r: Run) => {
    const centres = ids.map((id) => {
      const box = parts.current.get(id)!.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    return dragSteps(centres, ids.indexOf(r.id), r.y);
  };
  const update = (r: Run) => {
    const box = scrollerOf(parts.current.get(r.id));
    setLifted({ id: r.id, dy: r.y - r.startY + (scrolled(box) - r.scroll), steps: plan(r) });
  };
  const tick = () => {
    const r = run.current;
    if (!r?.lifted) return;
    const box = scrollerOf(parts.current.get(r.id));
    const dock = document.querySelector<HTMLElement>('.mo-editor-sketch-docked');
    const top = Math.max(box?.getBoundingClientRect().top ?? 0, 72);
    const bottom = Math.min(
      box?.getBoundingClientRect().bottom ?? innerHeight,
      dock?.offsetHeight ? dock.getBoundingClientRect().top : innerHeight,
    );
    const step = edgeScroll(r.y, top, bottom);
    if (step) (box ?? window).scrollBy(0, step);
    update(r);
    r.frame = requestAnimationFrame(tick);
  };
  const unblock = () => {
    if (block.current) document.removeEventListener('touchmove', block.current);
    block.current = null;
  };
  const stop = () => {
    if (run.current) {
      cancelAnimationFrame(run.current.frame);
      clearTimeout(run.current.timer);
    }
    unblock();
    run.current = null;
    setLifted(null);
  };
  const lift = (r: Run) => {
    r.lifted = true;
    r.target.setPointerCapture(r.pointer);
    navigator.vibrate?.(10);
    r.onLift?.();
    block.current = (t: TouchEvent) => t.cancelable && t.preventDefault();
    document.addEventListener('touchmove', block.current, { passive: false });
    r.frame = requestAnimationFrame(tick);
  };
  const down = (e: ReactPointerEvent<HTMLElement>, id: string, hold?: () => void) => {
    if (e.pointerType === 'mouse' && (e.button !== 0 || hold)) return;
    if (hold && !canPress(e.pointerType, e.isPrimary)) return;
    const r: Run = {
      id,
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      startY: e.clientY,
      scroll: scrolled(scrollerOf(parts.current.get(id))),
      lifted: false,
      frame: 0,
      timer: 0,
      hold: !!hold,
      target: e.currentTarget,
      onLift: hold,
    };
    if (hold) r.timer = window.setTimeout(() => run.current === r && lift(r), 500);
    else e.currentTarget.setPointerCapture(e.pointerId);
    run.current = r;
  };
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const r = run.current;
    if (!r || r.pointer !== e.pointerId) return;
    r.y = e.clientY;
    if (r.lifted || !movedAway({ x: r.x, y: r.startY }, e.clientX, e.clientY)) return;
    if (r.hold) stop();
    else {
      r.lifted = true;
      navigator.vibrate?.(10);
      r.frame = requestAnimationFrame(tick);
    }
  };
  const up = (e: ReactPointerEvent) => {
    const r = run.current;
    if (!r || r.pointer !== e.pointerId) return;
    r.y = e.clientY;
    const steps = r.lifted ? plan(r) : 0;
    const was = r.lifted;
    stop();
    if (was) {
      after.current = true;
      setTimeout(() => (after.current = false), 100);
    }
    if (steps) onMove(r.id, steps);
  };
  const track = { onPointerMove: move, onPointerUp: up, onPointerCancel: stop };
  return {
    part: (id: string) => (el: HTMLElement | null) => void (el ? parts.current.set(id, el) : parts.current.delete(id)),
    lifted,
    wasDragged: () => after.current,
    drop: (id: string) => {
      if (!lifted?.steps) return null;
      const target = ids[ids.indexOf(lifted.id) + lifted.steps];
      return target === id ? (lifted.steps < 0 ? 'above' : 'below') : null;
    },
    handle: (id: string) => ({ onPointerDown: (e: ReactPointerEvent<HTMLElement>) => down(e, id), ...track }),
    press: (e: ReactPointerEvent<HTMLElement>, id: string, onLift: () => void) => down(e, id, onLift),
    track,
  };
}

function Tool({ icon, label }: { icon: string; label: string }) {
  return <ToolbarButton icon={materialIcon(icon)} label={label} onClick={none} />;
}

function PageTools({ outline, onOutline }: { outline: boolean; onOutline: () => void }) {
  return (
    <>
      <Tool icon="add" label={say.add} />
      <Tool icon="undo" label={say.undo} />
      <Tool icon="redo" label={say.redo} />
      <ToolbarButton icon={materialIcon('list')} label={say.outline} selected={outline} onClick={onOutline} />
      <Tool icon="devices" label={say.size} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

type Level = {
  name: string;
  kind: 'block' | 'item' | 'text';
  place: number;
  of: number;
  up: () => void;
  down: () => void;
  handle: object;
  parent?: { name: string; select: () => void };
};

function LevelBar({ level }: { level: Level }) {
  const { name, kind } = level;
  const [moreAt, setMoreAt] = useState<HTMLElement | null>(null);
  return (
    <SiteToolbar label={say.toolsOf(name)} kind="floating" className="mo-editor-sketch-bar mo-editor-sketch-above">
      <span className="mo-editor-sketch-handle" {...level.handle}>
        <ToolbarButton icon={materialIcon('drag_indicator')} label={say.dragLabel(name)} onClick={none} />
      </span>
      {kind === 'text' && (
        <>
          <Tool icon="format_bold" label={say.bold} />
          <Tool icon="format_italic" label={say.italic} />
          <Tool icon="link" label={say.link} />
        </>
      )}
      {level.parent && (
        <ToolbarButton
          icon={materialIcon('subdirectory_arrow_left')}
          label={say.selectBlock(level.parent.name)}
          onClick={level.parent.select}
        />
      )}
      <ToolbarButton icon={materialIcon('keyboard_arrow_up')} label={say.moveUp(name)} disabled={level.place === 1} onClick={level.up} />
      <ToolbarButton
        icon={materialIcon('keyboard_arrow_down')}
        label={say.moveDown(name)}
        disabled={level.place === level.of}
        onClick={level.down}
      />
      {kind !== 'text' && <Tool icon="tune" label={say.settings(name)} />}
      <ToolbarButton
        icon={materialIcon('more_vert')}
        label={say.more}
        popup={!!moreAt}
        onClick={(e) => setMoreAt(moreAt ? null : e.currentTarget)}
      />
      <span className="mo-editor-sketch-menu" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
        <Menu popup="end" anchor={moreAt} label={say.more} onClose={() => setMoreAt(null)}>
          {kind === 'text' &&
            (
              [
                ['text_fields', say.textStyle],
                ['format_list_bulleted', say.list],
                ['format_align_left', say.align],
                ['palette', say.color],
              ] as const
            ).map(([icon, label]) => (
              <MenuItem key={icon} icon={materialIcon(icon)} onClick={() => setMoreAt(null)}>
                {label}
              </MenuItem>
            ))}
          <MenuItem icon={materialIcon(kind === 'item' ? 'visibility_off' : 'content_copy')} onClick={() => setMoreAt(null)}>
            {kind === 'item' ? say.hide(name) : say.duplicate(name)}
          </MenuItem>
          <MenuItem icon={materialIcon('delete')} onClick={() => setMoreAt(null)}>
            {say.remove(name)}
          </MenuItem>
        </Menu>
      </span>
    </SiteToolbar>
  );
}

const rowsOf = (body: HTMLElement | null) =>
  Array.from(body?.querySelector('ul')?.children ?? []).filter((el): el is HTMLElement => el.tagName === 'LI');

export default function ToolbarSketch() {
  const [blocks, setBlocks] = useState(start);
  const [selection, setSelection] = useState<Selection>(null);
  const [outline, setOutline] = useState(false);
  const clear = () => setSelection(null);
  const moveBlock = (id: string, steps: number) => {
    const next = moved(blocks, id, steps);
    setBlocks(next);
    const block = next.find((b) => b.id === id)!;
    announce(say.placed(block.name, next.indexOf(block) + 1, next.length));
  };
  const moveItem = (blockId: string, id: string, steps: number) => {
    const block = blocks.find((b) => b.id === blockId)!;
    const items = moved(block.items, id, steps);
    setBlocks(blocks.map((b) => (b.id === blockId ? { ...b, items } : b)));
    const item = items.find((i) => i.id === id)!;
    announce(say.placed(item.name, items.indexOf(item) + 1, items.length));
  };
  const order = useReorder(
    blocks.map((b) => b.id),
    moveBlock,
  );
  const list = useReorder(
    blocks.map((b) => b.id),
    moveBlock,
  );
  return (
    <Screen title={say.title} back={back}>
      <div className="mo-editor-sketch">
        <p>{say.intro}</p>
        <div className="mo-editor-sketch-variants">
          <SiteChip kind="filter" selected={outline} label={say.outline} onClick={() => setOutline(!outline)} />
        </div>
        {outline && (
          <SiteList>
            {blocks.map((block) => {
              const dy = list.lifted?.id === block.id ? list.lifted.dy : null;
              const drop = list.drop(block.id);
              return (
                <SiteListItem
                  key={block.id}
                  headline={block.name}
                  supporting={say.itemCount(block.items.length)}
                  selected={selection?.kind === 'block' && selection.block === block.id}
                  dragged={dy !== null}
                  onClick={() => setSelection({ kind: 'block', block: block.id })}
                  className={drop ? `mo-editor-sketch-drop-${drop}` : undefined}
                  li={
                    { ref: list.part(block.id), style: dy === null ? undefined : { transform: `translateY(${dy}px)`, zIndex: 2 } } as never
                  }
                  trailing={
                    <SiteIconButton
                      icon="drag_indicator"
                      label={say.dragLabel(block.name)}
                      className="mo-editor-sketch-handle"
                      {...list.handle(block.id)}
                      onClick={(e: { stopPropagation: () => void }) => e.stopPropagation()}
                    />
                  }
                />
              );
            })}
          </SiteList>
        )}
        <div className="mo-editor-sketch-page" onClick={clear}>
          {blocks.map((block, bi) => (
            <BlockView
              key={block.id}
              block={block}
              place={bi + 1}
              of={blocks.length}
              selection={selection}
              select={setSelection}
              order={order}
              moveBlock={moveBlock}
              moveItem={moveItem}
            />
          ))}
        </div>
      </div>
      <SiteToolbar label={say.dockedLabel} kind="docked" className="mo-editor-sketch-docked">
        <PageTools outline={outline} onOutline={() => setOutline(!outline)} />
      </SiteToolbar>
      <SiteToolbar label={say.sideLabel} kind="floating" vertical className="mo-editor-sketch-side">
        <PageTools outline={outline} onOutline={() => setOutline(!outline)} />
      </SiteToolbar>
    </Screen>
  );
}

function BlockView({
  block,
  place,
  of,
  selection,
  select,
  order,
  moveBlock,
  moveItem,
}: {
  block: Block;
  place: number;
  of: number;
  selection: Selection;
  select: (s: Selection) => void;
  order: ReturnType<typeof useReorder>;
  moveBlock: (id: string, steps: number) => void;
  moveItem: (block: string, id: string, steps: number) => void;
}) {
  const body = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const inner = useReorder(
    block.items.map((i) => i.id),
    (id, steps) => moveItem(block.id, id, steps),
  );
  const blockSelected = selection?.kind === 'block' && selection.block === block.id;
  const itemId = selection?.kind === 'item' && selection.block === block.id ? selection.item : null;
  const pickBlock = () => select({ kind: 'block', block: block.id });
  const lifted = order.lifted?.id === block.id ? order.lifted.dy : null;
  const drop = order.drop(block.id);

  useLayoutEffect(() => {
    let found: HTMLElement | null = null;
    rowsOf(body.current).forEach((li, i) => {
      const item = block.items[i];
      if (!item) return;
      inner.part(item.id)(li);
      const dy = inner.lifted?.id === item.id ? inner.lifted.dy : null;
      const itemDrop = inner.drop(item.id);
      li.dataset.sketchItem = item.id;
      li.toggleAttribute('data-selected', itemId === item.id);
      li.classList.toggle('mo-editor-sketch-lifted', dy !== null);
      li.classList.toggle('mo-editor-sketch-drop-above', itemDrop === 'above');
      li.classList.toggle('mo-editor-sketch-drop-below', itemDrop === 'below');
      li.style.transform = dy === null ? '' : `translateY(${dy}px) scale(1.02)`;
      if (itemId === item.id) found = li;
    });
    setHost(found);
  });

  const itemLevel = (item: Item, ii: number): Level => ({
    name: item.name,
    kind: 'item',
    place: ii + 1,
    of: block.items.length,
    up: () => moveItem(block.id, item.id, -1),
    down: () => moveItem(block.id, item.id, 1),
    handle: inner.handle(item.id),
    parent: { name: block.name, select: pickBlock },
  });
  const blockLevel: Level = {
    name: block.name,
    kind: block.kind === 'text' || block.kind === 'heading' ? 'text' : 'block',
    place,
    of,
    up: () => moveBlock(block.id, -1),
    down: () => moveBlock(block.id, 1),
    handle: order.handle(block.id),
  };
  const itemAt = (target: Element) => {
    const li = target.closest('li');
    return li ? block.items[rowsOf(body.current).indexOf(li)] : undefined;
  };
  const selectedIndex = block.items.findIndex((i) => i.id === itemId);

  return (
    <div
      ref={order.part(block.id)}
      className={['mo-editor-sketch-block', lifted !== null && 'mo-editor-sketch-lifted', drop && `mo-editor-sketch-drop-${drop}`]
        .filter(Boolean)
        .join(' ')}
      role="group"
      aria-label={block.name}
      data-selected={blockSelected || undefined}
      style={lifted === null ? undefined : { transform: `translateY(${lifted}px) scale(1.02)` }}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!(e.target instanceof Element) || e.target.closest('.mo-editor-sketch-bar')) return;
        const item = itemAt(e.target);
        if (item) inner.press(e, item.id, () => select({ kind: 'item', block: block.id, item: item.id }));
        else order.press(e, block.id, pickBlock);
      }}
      onPointerMove={(e) => {
        inner.track.onPointerMove(e);
        order.track.onPointerMove(e);
      }}
      onPointerUp={(e) => {
        inner.track.onPointerUp(e);
        order.track.onPointerUp(e);
      }}
      onPointerCancel={() => {
        inner.track.onPointerCancel();
        order.track.onPointerCancel();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!(e.target instanceof Element) || e.target.closest('.mo-editor-sketch-bar')) return;
        if (order.wasDragged() || inner.wasDragged()) return;
        const item = itemAt(e.target);
        if (item) select({ kind: 'item', block: block.id, item: item.id });
        else pickBlock();
      }}
    >
      {blockSelected && <LevelBar level={blockLevel} />}
      {host && selectedIndex >= 0 && createPortal(<LevelBar level={itemLevel(block.items[selectedIndex]!, selectedIndex)} />, host)}
      <div ref={body} className="mo-editor-sketch-body">
        {block.kind === 'heading' ? (
          <h2 className="mo-type-headline-small">{block.text}</h2>
        ) : block.kind === 'text' ? (
          <p>{block.text}</p>
        ) : block.kind === 'cards' ? (
          <LinkCards
            more=""
            items={block.items.map((i) => ({ media: 'icon' as const, icon: i.icon, title: i.name, text: i.text, buttons: [] }))}
          />
        ) : (
          <Rows items={block.items.map((i) => ({ icon: i.icon, title: i.name, text: i.text }))} />
        )}
      </div>
    </div>
  );
}
