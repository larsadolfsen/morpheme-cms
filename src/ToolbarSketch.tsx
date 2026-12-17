import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import Screen from './Screen';
import { SiteCard, SiteChip, SiteIconButton, SiteList, SiteListItem, SiteToolbar } from './themeUi';
import { ToolbarButton } from './ui';
import { materialIcon } from './icon';
import { dragSteps } from './blockDrag.mjs';
import { edgeScroll, movedAway } from '@theme/ui/longPressRules.mjs';
import { announce } from '../lib/announce';
import { t } from './i18n';

const say = t.parts.screens.toolbarSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };

type Item = { id: string; name: string };
type Block = { id: string; name: string; items: Item[] };
type Selection = { kind: 'text' } | { kind: 'block'; block: string } | { kind: 'item'; block: string; item: string } | null;

const start: Block[] = [
  { id: 'services', name: say.blocks.services, items: say.items.services.map((name) => ({ id: name, name })) },
  { id: 'hours', name: say.blocks.hours, items: say.items.hours.map((name) => ({ id: name, name })) },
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

type Run = { id: string; pointer: number; x: number; y: number; startY: number; scroll: number; lifted: boolean; frame: number };

function useReorder(ids: string[], onMove: (id: string, steps: number) => void) {
  const parts = useRef(new Map<string, HTMLElement>());
  const run = useRef<Run | null>(null);
  const after = useRef(false);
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
  const stop = () => {
    if (run.current) cancelAnimationFrame(run.current.frame);
    run.current = null;
    setLifted(null);
  };
  return {
    part: (id: string) => (el: HTMLElement | null) => void (el ? parts.current.set(id, el) : parts.current.delete(id)),
    lifted,
    wasDragged: () => after.current,
    drop: (id: string) => {
      if (!lifted?.steps) return null;
      const target = ids[ids.indexOf(lifted.id) + lifted.steps];
      return target === id ? (lifted.steps < 0 ? 'above' : 'below') : null;
    },
    handle: (id: string) => ({
      onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        run.current = {
          id,
          pointer: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          startY: e.clientY,
          scroll: scrolled(scrollerOf(parts.current.get(id))),
          lifted: false,
          frame: 0,
        };
      },
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        const r = run.current;
        if (!r || r.pointer !== e.pointerId) return;
        r.y = e.clientY;
        if (!r.lifted && movedAway({ x: r.x, y: r.startY }, e.clientX, e.clientY)) {
          r.lifted = true;
          navigator.vibrate?.(10);
          r.frame = requestAnimationFrame(tick);
        }
      },
      onPointerUp: (e: ReactPointerEvent) => {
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
        if (steps) onMove(id, steps);
      },
      onPointerCancel: stop,
    }),
  };
}

function Tool({ icon, label }: { icon: string; label: string }) {
  return <ToolbarButton icon={materialIcon(icon)} label={label} onClick={none} />;
}

function TextTools() {
  return (
    <>
      <Tool icon="format_bold" label={say.bold} />
      <Tool icon="format_italic" label={say.italic} />
      <span className="mo-editor-sketch-wide">
        <Tool icon="text_fields" label={say.textStyle} />
      </span>
      <Tool icon="format_list_bulleted" label={say.list} />
      <span className="mo-editor-sketch-wide">
        <Tool icon="format_align_left" label={say.align} />
      </span>
      <Tool icon="link" label={say.link} />
      <span className="mo-editor-sketch-wide">
        <Tool icon="palette" label={say.color} />
      </span>
      <Tool icon="more_vert" label={say.more} />
    </>
  );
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

type Level = { name: string; kind: 'block' | 'item'; place: number; of: number; up: () => void; down: () => void };

function LevelBar({ level, anchored }: { level: Level; anchored: boolean }) {
  const { name, kind } = level;
  return (
    <SiteToolbar label={say.toolsOf(name)} kind="floating" className={anchored ? 'mo-editor-sketch-above' : undefined}>
      <ToolbarButton icon={materialIcon('keyboard_arrow_up')} label={say.moveUp(name)} disabled={level.place === 1} onClick={level.up} />
      <ToolbarButton
        icon={materialIcon('keyboard_arrow_down')}
        label={say.moveDown(name)}
        disabled={level.place === level.of}
        onClick={level.down}
      />
      <Tool icon={kind === 'block' ? 'content_copy' : 'visibility_off'} label={kind === 'block' ? say.duplicate(name) : say.hide(name)} />
      <Tool icon="tune" label={say.settings(name)} />
      <Tool icon="more_vert" label={say.more} />
    </SiteToolbar>
  );
}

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
  const pageHandle = (block: Block) => (
    <SiteIconButton
      icon="drag_indicator"
      label={say.dragLabel(block.name)}
      className="mo-editor-sketch-handle"
      {...order.handle(block.id)}
      onClick={(e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        if (!order.wasDragged()) setSelection({ kind: 'block', block: block.id });
      }}
    />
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
        <div className="mo-editor-sketch-page" data-dragging={order.lifted ? '' : undefined} onClick={clear}>
          <SiteToolbar label={say.textToolsLabel} kind="docked" className="mo-editor-sketch-text">
            <TextTools />
          </SiteToolbar>
          <h2 className="mo-type-headline-small">{say.heading}</h2>
          <p
            className="mo-editor-sketch-text-line"
            data-selected={selection?.kind === 'text' || undefined}
            onClick={(e) => {
              e.stopPropagation();
              setSelection({ kind: 'text' });
            }}
          >
            {say.paragraph}
          </p>
          {blocks.map((block, bi) => (
            <BlockView
              key={block.id}
              block={block}
              place={bi + 1}
              of={blocks.length}
              selection={selection}
              select={setSelection}
              order={order}
              blockHandle={pageHandle(block)}
              moveBlock={moveBlock}
              moveItem={moveItem}
            />
          ))}
          <p>{say.paragraph}</p>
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
  blockHandle,
  moveBlock,
  moveItem,
}: {
  block: Block;
  place: number;
  of: number;
  selection: Selection;
  select: (s: Selection) => void;
  order: ReturnType<typeof useReorder>;
  blockHandle: ReactNode;
  moveBlock: (id: string, steps: number) => void;
  moveItem: (block: string, id: string, steps: number) => void;
}) {
  const inner = useReorder(
    block.items.map((i) => i.id),
    (id, steps) => moveItem(block.id, id, steps),
  );
  const blockSelected = selection?.kind === 'block' && selection.block === block.id;
  const itemId = selection?.kind === 'item' && selection.block === block.id ? selection.item : null;
  const blockLevel: Level = {
    name: block.name,
    kind: 'block',
    place,
    of,
    up: () => moveBlock(block.id, -1),
    down: () => moveBlock(block.id, 1),
  };
  const lifted = order.lifted?.id === block.id ? order.lifted.dy : null;
  const drop = order.drop(block.id);
  const pickBlock = () => select({ kind: 'block', block: block.id });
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
      onClick={(e) => {
        e.stopPropagation();
        pickBlock();
      }}
    >
      {blockSelected && <LevelBar level={blockLevel} anchored />}
      <SiteCard kind="outlined" dragged={lifted !== null}>
        <div className="mo-editor-sketch-head">
          {blockHandle}
          <span className="mo-type-title-small">{block.name}</span>
        </div>
        <ul className="mo-editor-sketch-items">
          {block.items.map((item, ii) => {
            const level: Level = {
              name: item.name,
              kind: 'item',
              place: ii + 1,
              of: block.items.length,
              up: () => moveItem(block.id, item.id, -1),
              down: () => moveItem(block.id, item.id, 1),
            };
            const selected = itemId === item.id;
            const dy = inner.lifted?.id === item.id ? inner.lifted.dy : null;
            const itemDrop = inner.drop(item.id);
            const pick = () => select({ kind: 'item', block: block.id, item: item.id });
            return (
              <li
                key={item.id}
                ref={inner.part(item.id)}
                className={[
                  'mo-editor-sketch-item',
                  dy !== null && 'mo-editor-sketch-lifted',
                  itemDrop && `mo-editor-sketch-drop-${itemDrop}`,
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={dy === null ? undefined : { transform: `translateY(${dy}px) scale(1.02)` }}
                onClick={(e) => {
                  e.stopPropagation();
                  pick();
                }}
              >
                {selected && <LevelBar level={level} anchored />}
                <SiteIconButton
                  icon="drag_indicator"
                  label={say.dragLabel(item.name)}
                  className="mo-editor-sketch-handle"
                  {...inner.handle(item.id)}
                  onClick={(e: { stopPropagation: () => void }) => {
                    e.stopPropagation();
                    if (!inner.wasDragged()) pick();
                  }}
                />
                <div className="mo-editor-sketch-card" role="group" aria-label={item.name}>
                  <SiteCard kind="filled" selected={selected} dragged={dy !== null} headline={item.name} supporting={say.itemText} />
                </div>
              </li>
            );
          })}
        </ul>
      </SiteCard>
    </div>
  );
}
