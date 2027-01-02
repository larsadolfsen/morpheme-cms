import { useEffect, useRef, useState } from 'react';
import { dragSteps } from './blockDrag.mjs';
import { dragGesture } from './dragGesture';
import { blockOf, moveInfo, placeAt, placeOf, type SortMove, type SortRow } from './moveTree.mjs';

const LEVEL = 48;
const ROW = '[data-sortable-row]';
const NOT_A_GRIP = 'input, textarea, select, .mo-list__item-expand-actions, .mo-list__item-selectable';
const CLOSED = '.mo-list__item-expand:not([open]) > .mo-list__item-expand-body *';

export type SortInfo = { id: string; position: number; numberOfItems: number; level: number; cancelled: boolean };

export type SortOptions = {
  levels?: number;
  onMove: (move: SortMove) => void;
  say: (info: SortInfo) => void;
};

type Drag = {
  id: string;
  rows: SortRow[];
  items: HTMLElement[];
  parents: number[];
  heights: number[];
  centres: number[];
  start: number;
  size: number;
  extent: number;
  reach: [number, number];
  dir: number;
  containers: Set<number>;
  to: SortMove & { at: number; depth: number };
};

function scrollerOf(el: HTMLElement) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  return null;
}

const scrolled = (box: HTMLElement | null) => (box?.scrollTop ?? 0) + window.scrollY;

const rowId = (el: Element) => el.querySelector<HTMLElement>(ROW)!.dataset.sortableRow!;

function measure(root: HTMLElement, id: string) {
  const heads = [...root.querySelectorAll<HTMLElement>(ROW)].filter((h) => !h.matches(CLOSED));
  const rows = heads.map((h) => ({
    id: h.dataset.sortableRow!,
    depth: Number(h.dataset.sortableDepth),
    below: Number(h.dataset.sortableBelow),
  }));
  const { start, end } = blockOf(rows, id)!;
  const items = heads.map((h) => h.closest('li')!);
  const rects = heads.map((h) => h.getBoundingClientRect());
  const boxes = items.map((el) => el.getBoundingClientRect());
  const top = boxes[start]!.top;
  const bottom = Math.max(...boxes.slice(start, end).map((box) => box.bottom));
  const list = root.getBoundingClientRect();
  const parents = items.map((el, i) => items.findLastIndex((other, j) => j < i && other !== el && other.contains(el)));
  return {
    rows,
    items,
    parents,
    containers: new Set(parents),
    heights: boxes.map((box) => box.height),
    centres: rects.filter((_, i) => i <= start || i >= end).map((r) => r.top + r.height / 2),
    start,
    size: end - start,
    reach: [list.top - top, list.bottom - bottom] as [number, number],
    extent: bottom - top + (parseFloat(getComputedStyle(items[start]!.parentElement!).rowGap) || 0),
  };
}

function sortable(root: HTMLElement, options: { current: SortOptions }, lifted: (id: string | null) => void) {
  let run: Drag | null = null;

  const follow = (dx: number, dy: number) => {
    if (!run) return;
    const { start, size, extent } = run;
    const at = start + dragSteps(run.centres, start, run.centres[start]! + dy);
    const depth = run.rows[start]!.depth + Math.trunc((dx * run.dir) / LEVEL);
    const to = placeAt(run.rows, run.id, at, depth, options.current.levels ?? 0);
    if (to) run.to = { ...to, at };
    const resized = new Map<number, number>();
    const resize = (from: number, by: number) => {
      for (let p = from; p >= 0; p = run!.parents[p]!) if (run!.containers.has(p)) resized.set(p, (resized.get(p) ?? 0) + by);
    };
    resize(
      run.rows.findIndex((r) => r.id === run!.to.parent),
      extent,
    );
    resize(run.parents[start]!, -extent);
    run.items.forEach((el, i) => {
      const by = resized.get(i);
      el.style.height = by ? `${run!.heights[i]! + by}px` : '';
    });
    const inBlock = (i: number) => i >= start && i < start + size;
    const shifted = (i: number) => {
      let pushed = 0;
      for (const [p, by] of resized) if (p < i && !run!.items[p]!.contains(run!.items[i]!)) pushed += by;
      if (inBlock(i)) return Math.min(run!.reach[1], Math.max(run!.reach[0], dy)) - pushed;
      const k = i < start ? i : i - size;
      return (k >= run!.to.at && k < start ? extent : k >= start && k < run!.to.at ? -extent : 0) - pushed;
    };
    const shifts = run.items.map((_, i) => shifted(i));
    run.items.forEach((el, i) => {
      const parent = run!.parents[i]!;
      const y = shifts[i]! - (parent < 0 ? 0 : shifts[parent]!);
      el.style.translate = y ? `0 ${y}px` : '';
    });
    const moved = run.to.depth - run.rows[start]!.depth;
    run.items[start]!.style.marginInlineStart = moved ? `calc(${moved} * var(--mo-comp-list-expand-padding-inline, 1rem))` : '';
  };

  const lift = (id: string) => {
    const found = measure(root, id);
    const box = scrollerOf(root);
    run = {
      ...found,
      id,
      dir: getComputedStyle(root).direction === 'rtl' ? -1 : 1,
      to: { ...placeOf(found.rows, id)!, at: found.start, depth: found.rows[found.start]!.depth },
    };
    root.style.height = `${root.getBoundingClientRect().height}px`;
    root.dataset.sorting = '';
    run.items[run.start]!.dataset.dragged = '';
    lifted(id);
    return {
      at: () => scrolled(box),
      by: (step: number) => (box ?? window).scrollBy(0, step),
      bounds: () => box?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight },
    };
  };

  const settle = (id: string, from: DOMRect) => {
    requestAnimationFrame(() => {
      const head = root.querySelector(`[data-sortable-row="${CSS.escape(id)}"]`);
      const el = head?.closest('li');
      if (!head || !el) return;
      const to = head.getBoundingClientRect();
      el.style.translate = `${from.left - to.left}px ${from.top - to.top}px`;
      el.dataset.dragged = '';
      el.getBoundingClientRect();
      root.dataset.sorting = 'drop';
      el.style.translate = '';
      Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
        delete el.dataset.dragged;
        if (!run) delete root.dataset.sorting;
      });
    });
  };

  const drop = (cancelled: boolean) => {
    if (!run) return;
    const { id, rows, start, items, to } = run;
    const from = items[start]!.querySelector(ROW)!.getBoundingClientRect();
    run = null;
    for (const el of items) el.style.translate = el.style.height = el.style.marginInlineStart = '';
    root.style.height = '';
    delete items[start]!.dataset.dragged;
    delete root.dataset.sorting;
    lifted(null);
    const was = placeOf(rows, id)!;
    const moved = !cancelled && (to.parent !== was.parent || to.before !== was.before);
    if (moved) options.current.onMove({ id, parent: to.parent, before: to.before });
    if (moved || cancelled) options.current.say({ ...moveInfo(rows, moved ? to : was), cancelled });
    settle(id, from);
  };

  const grip = (target: Element) => {
    const handle = target.closest('[data-sortable-handle]');
    const item = (handle ?? target.closest(ROW))?.closest('li');
    return item && (handle || !target.closest(NOT_A_GRIP)) ? { id: rowId(item), handle: !!handle } : null;
  };

  return dragGesture(root, { grip, lift, follow, drop });
}

export function useSortable(options: SortOptions) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const latest = useRef(options);
  latest.current = options;
  useEffect(() => (root ? sortable(root, latest, setDragged) : undefined), [root]);
  return {
    list: setRoot,
    dragged,
    row: (id: string, depth = 0, below = 0) => ({
      'data-sortable-row': id,
      'data-sortable-depth': depth,
      'data-sortable-below': below,
    }),
    handle: { 'data-sortable-handle': true },
  };
}
