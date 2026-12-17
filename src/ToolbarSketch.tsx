import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import Screen from './Screen';
import { SiteCard, SiteChip, SiteDropdownMenu, SiteIconButton, SiteMenuItem, SiteToolbar } from './themeUi';
import { ToolbarButton } from './ui';
import { materialIcon } from './icon';
import { dragSteps } from './blockDrag.mjs';
import { movedAway } from '@theme/ui/longPressRules.mjs';
import { announce } from '../lib/announce';
import { t } from './i18n';

const say = t.parts.screens.toolbarSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };
const variants = ['bar', 'row', 'menu'] as const;
type Variant = (typeof variants)[number];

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

function useReorder(ids: string[], onMove: (id: string, steps: number) => void) {
  const parts = useRef(new Map<string, HTMLElement>());
  const run = useRef<{ id: string; pointer: number; x: number; y: number; lifted: boolean } | null>(null);
  const after = useRef(false);
  const [lifted, setLifted] = useState<{ id: string; dy: number } | null>(null);
  const finish = (e: ReactPointerEvent) => {
    const r = run.current;
    if (!r || r.pointer !== e.pointerId) return;
    run.current = null;
    if (!r.lifted) return;
    after.current = true;
    setTimeout(() => (after.current = false), 100);
    setLifted(null);
    const self = ids.indexOf(r.id);
    const centres = ids.map((id) => {
      const box = parts.current.get(id)!.getBoundingClientRect();
      return box.top + box.height / 2 - (id === r.id ? e.clientY - r.y : 0);
    });
    const steps = dragSteps(centres, self, e.clientY);
    if (steps) onMove(r.id, steps);
  };
  return {
    part: (id: string) => (el: HTMLElement | null) => void (el ? parts.current.set(id, el) : parts.current.delete(id)),
    lifted,
    wasDragged: () => after.current,
    handle: (id: string) => ({
      onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        run.current = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, lifted: false };
      },
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        const r = run.current;
        if (!r || r.pointer !== e.pointerId) return;
        if (!r.lifted && movedAway(r, e.clientX, e.clientY)) r.lifted = true;
        if (r.lifted) setLifted({ id, dy: e.clientY - r.y });
      },
      onPointerUp: finish,
      onPointerCancel: (e: ReactPointerEvent) => {
        run.current = null;
        setLifted(null);
        void e;
      },
    }),
  };
}

function Tool({ icon, label }: { icon: string; label: string }) {
  return <ToolbarButton icon={materialIcon(icon)} label={label} onClick={none} />;
}

function Move({ name, place, of, up, down }: { name: string; place: number; of: number; up: () => void; down: () => void }) {
  return (
    <>
      <ToolbarButton icon={materialIcon('keyboard_arrow_up')} label={say.moveUp(name)} disabled={place === 1} onClick={up} />
      <ToolbarButton icon={materialIcon('keyboard_arrow_down')} label={say.moveDown(name)} disabled={place === of} onClick={down} />
    </>
  );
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

function PageTools() {
  return (
    <>
      <Tool icon="add" label={say.add} />
      <Tool icon="undo" label={say.undo} />
      <Tool icon="redo" label={say.redo} />
      <Tool icon="devices" label={say.size} />
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

type Level = {
  name: string;
  place: number;
  of: number;
  kind: 'block' | 'item';
  up: () => void;
  down: () => void;
};

function LevelTools({ level }: { level: Level }) {
  const { name, kind } = level;
  return (
    <>
      <Move name={name} place={level.place} of={level.of} up={level.up} down={level.down} />
      {kind === 'block' ? (
        <>
          <Tool icon="content_copy" label={say.duplicate(name)} />
          <Tool icon="tune" label={say.settings(name)} />
        </>
      ) : (
        <>
          <Tool icon="visibility_off" label={say.hide(name)} />
          <Tool icon="tune" label={say.settings(name)} />
        </>
      )}
      <Tool icon="more_vert" label={say.more} />
    </>
  );
}

function LevelMenu({
  level,
  handle,
  dragged,
  onOpen,
}: {
  level: Level;
  handle: ReturnType<ReturnType<typeof useReorder>['handle']>;
  dragged: () => boolean;
  onOpen: () => void;
}) {
  const { name } = level;
  return (
    <SiteDropdownMenu
      iconButton
      icon="drag_indicator"
      label={say.menuOf(name)}
      className="mo-editor-sketch-handle"
      {...handle}
      onClick={(e: { preventDefault: () => void }) => (dragged() ? e.preventDefault() : onOpen())}
    >
      <SiteMenuItem icon="keyboard_arrow_up" disabled={level.place === 1} onClick={level.up}>
        {say.moveUp(name)}
      </SiteMenuItem>
      <SiteMenuItem icon="keyboard_arrow_down" disabled={level.place === level.of} onClick={level.down}>
        {say.moveDown(name)}
      </SiteMenuItem>
      <SiteMenuItem icon={level.kind === 'block' ? 'content_copy' : 'visibility_off'}>
        {level.kind === 'block' ? say.duplicate(name) : say.hide(name)}
      </SiteMenuItem>
      <SiteMenuItem icon="tune">{say.settings(name)}</SiteMenuItem>
      <SiteMenuItem icon="delete">{say.remove(name)}</SiteMenuItem>
    </SiteDropdownMenu>
  );
}

export default function ToolbarSketch() {
  const [variant, setVariant] = useState<Variant>('bar');
  const [blocks, setBlocks] = useState(start);
  const [selection, setSelection] = useState<Selection>(null);
  const clear = () => setSelection(null);

  const order = useReorder(
    blocks.map((b) => b.id),
    (id, steps) => moveBlock(id, steps),
  );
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

  return (
    <Screen title={say.title} back={back}>
      <div className="mo-editor-sketch">
        <p>{say.intro}</p>
        <div className="mo-editor-sketch-variants" role="group" aria-label={say.variants}>
          {variants.map((v) => (
            <SiteChip
              key={v}
              kind="filter"
              selected={variant === v}
              label={say.variant[v]}
              onClick={() => {
                setVariant(v);
                clear();
              }}
            />
          ))}
        </div>
        <p>{say.variantHint[variant]}</p>
        <div className="mo-editor-sketch-page" onClick={clear}>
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
              variant={variant}
              selection={selection}
              select={setSelection}
              order={order}
              moveBlock={moveBlock}
              moveItem={moveItem}
            />
          ))}
          <p>{say.paragraph}</p>
        </div>
      </div>
      <SiteToolbar label={say.dockedLabel} kind="docked" className="mo-editor-sketch-docked">
        <PageTools />
      </SiteToolbar>
      <SiteToolbar label={say.sideLabel} kind="floating" vertical className="mo-editor-sketch-side">
        <PageTools />
      </SiteToolbar>
    </Screen>
  );
}

function BlockView({
  block,
  place,
  of,
  variant,
  selection,
  select,
  order,
  moveBlock,
  moveItem,
}: {
  block: Block;
  place: number;
  of: number;
  variant: Variant;
  selection: Selection;
  select: (s: Selection) => void;
  order: ReturnType<typeof useReorder>;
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
  const bar = (level: Level, label: string, anchored: boolean): ReactNode => (
    <SiteToolbar label={label} kind="floating" className={anchored ? 'mo-editor-sketch-above' : 'mo-editor-sketch-inside'}>
      <LevelTools level={level} />
    </SiteToolbar>
  );
  const handle = (id: string, level: Level, parts: ReturnType<typeof useReorder>, pick: () => void) =>
    variant === 'menu' ? (
      <LevelMenu level={level} handle={parts.handle(id)} dragged={parts.wasDragged} onOpen={pick} />
    ) : (
      <SiteIconButton
        icon="drag_indicator"
        label={say.dragLabel(level.name)}
        className="mo-editor-sketch-handle"
        {...parts.handle(id)}
        onClick={(e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          if (!parts.wasDragged()) pick();
        }}
      />
    );
  const pickBlock = () => select({ kind: 'block', block: block.id });
  return (
    <div
      ref={order.part(block.id)}
      className="mo-editor-sketch-block"
      data-selected={blockSelected || undefined}
      role="group"
      aria-label={block.name}
      style={lifted === null ? undefined : { transform: `translateY(${lifted}px)`, zIndex: 2 }}
      onClick={(e) => {
        e.stopPropagation();
        pickBlock();
      }}
    >
      {blockSelected && variant === 'bar' && bar(blockLevel, say.toolsOf(block.name), true)}
      <SiteCard kind="outlined" dragged={lifted !== null}>
        <div className="mo-editor-sketch-head">
          {handle(block.id, blockLevel, order, pickBlock)}
          <span className="mo-type-title-small">{block.name}</span>
        </div>
        {blockSelected && variant === 'row' && bar(blockLevel, say.toolsOf(block.name), false)}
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
            const pick = () => select({ kind: 'item', block: block.id, item: item.id });
            return (
              <li
                key={item.id}
                ref={inner.part(item.id)}
                className="mo-editor-sketch-item"
                style={dy === null ? undefined : { transform: `translateY(${dy}px)`, zIndex: 2 }}
                onClick={(e) => {
                  e.stopPropagation();
                  pick();
                }}
              >
                {selected && variant === 'bar' && bar(level, say.toolsOf(item.name), true)}
                {handle(item.id, level, inner, pick)}
                <div className="mo-editor-sketch-card" role="group" aria-label={item.name}>
                  {selected && variant === 'row' && bar(level, say.toolsOf(item.name), false)}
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
