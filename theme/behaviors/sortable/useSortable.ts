import { useEffect, useRef, useState } from 'react';
import { announce } from '@morphemecms/cms/lib/announce';
import { HOLD, canPress, edgeScroll, movedAway } from '../long-press/longPressRules.mjs';
import { dragSteps } from './blockDrag.mjs';
import { blockOf, moveInfo, placeAt, placeOf, type SortMove, type SortRow } from './moveTree.mjs';

const LEVEL = 48;
const ROW = '[data-sortable-row]';
const NOT_A_GRIP = 'input, textarea, select, .mo-list__item-expand-actions, .mo-list__item-selectable';
const CLOSED = '.mo-list__item-expand:not([open]) > .mo-list__item-expand-body *';

export type SortInfo = { id: string; position: number; count: number; level: number; cancelled: boolean };

export type SortOptions = {
  levels?: number;
  onMove: (move: SortMove) => void;
  say: (info: SortInfo) => string;
};

type Press = { id: string; pointer: number; x: number; y: number; timer?: ReturnType<typeof setTimeout> };

type Drag = {
  id: string;
  pointer: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  rows: SortRow[];
  items: HTMLElement[];
  parents: number[];
  heights: number[];
  centres: number[];
  start: number;
  size: number;
  extent: number;
  reach: [number, number];
  indent: number;
  dir: number;
  box: HTMLElement | null;
  scroll: number;
  frame: number;
  drawn: string;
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
  const child = rows.findIndex((r, i) => i > 0 && r.depth === rows[i - 1]!.depth + 1);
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
    indent: (child > 0 && Math.abs(rects[child]!.left - rects[child - 1]!.left)) || 16,
  };
}

function sortable(root: HTMLElement, options: { current: SortOptions }, lifted: (id: string | null) => void) {
  let press: Press | null = null;
  let run: Drag | null = null;
  let hush: ReturnType<typeof setTimeout> | undefined;

  const follow = () => {
    if (!run) return;
    const { start, size, extent } = run;
    const drawn = `${run.x} ${run.y} ${scrolled(run.box)}`;
    if (drawn === run.drawn) return;
    run.drawn = drawn;
    const dy = run.y - run.startY + scrolled(run.box) - run.scroll;
    const at = start + dragSteps(run.centres, start, run.centres[start]! + dy);
    const depth = run.rows[start]!.depth + Math.trunc(((run.x - run.startX) * run.dir) / LEVEL);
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
    run.items[start]!.style.marginInlineStart = `${(run.to.depth - run.rows[start]!.depth) * run.indent}px`;
  };

  const tick = () => {
    if (!run) return;
    const bounds = run.box?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
    const step = edgeScroll(run.y, bounds.top, bounds.bottom);
    if (step) (run.box ?? window).scrollBy(0, step);
    follow();
    run.frame = requestAnimationFrame(tick);
  };

  const lift = () => {
    if (!press) return;
    const { id, pointer, x, y } = press;
    release();
    const found = measure(root, id);
    const box = scrollerOf(root);
    const now = placeOf(found.rows, id)!;
    run = {
      ...found,
      id,
      pointer,
      startX: x,
      startY: y,
      x,
      y,
      box,
      scroll: scrolled(box),
      dir: getComputedStyle(root).direction === 'rtl' ? -1 : 1,
      frame: 0,
      drawn: '',
      to: { ...now, at: found.start, depth: found.rows[found.start]!.depth },
    };
    root.setPointerCapture(pointer);
    root.style.height = `${root.getBoundingClientRect().height}px`;
    root.dataset.sorting = '';
    run.items[run.start]!.dataset.dragged = '';
    window.addEventListener('click', swallow, true);
    lifted(id);
    run.frame = requestAnimationFrame(tick);
  };

  const swallow = (e: MouseEvent) => {
    if (!e.detail) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const unswallow = () => window.removeEventListener('click', swallow, true);
  const quiet = () => {
    hush = setTimeout(unswallow, 100);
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

  const end = (cancelled: boolean) => {
    if (!run) return;
    const { id, rows, start, items, to, frame, pointer } = run;
    const from = items[start]!.querySelector(ROW)!.getBoundingClientRect();
    cancelAnimationFrame(frame);
    run = null;
    for (const el of items) el.style.translate = el.style.height = el.style.marginInlineStart = '';
    root.style.height = '';
    delete items[start]!.dataset.dragged;
    delete root.dataset.sorting;
    if (root.hasPointerCapture(pointer)) root.releasePointerCapture(pointer);
    lifted(null);
    const was = placeOf(rows, id)!;
    const moved = !cancelled && (to.parent !== was.parent || to.before !== was.before);
    if (moved) options.current.onMove({ id, parent: to.parent, before: to.before });
    if (moved || cancelled) announce(options.current.say({ ...moveInfo(rows, moved ? to : was), cancelled }));
    settle(id, from);
  };

  const release = () => {
    clearTimeout(press?.timer);
    press = null;
  };

  const down = (e: PointerEvent) => {
    if (run || press || e.button !== 0) return;
    clearTimeout(hush);
    unswallow();
    const target = e.target as Element;
    const handle = target.closest('[data-sortable-handle]');
    const item = (handle ?? target.closest(ROW))?.closest('li');
    if (!item || (!handle && (!canPress(e.pointerType, e.isPrimary) || target.closest(NOT_A_GRIP)))) return;
    press = { id: rowId(item), pointer: e.pointerId, x: e.clientX, y: e.clientY };
    if (handle) e.preventDefault();
    else
      press.timer = setTimeout(() => {
        navigator.vibrate?.(10);
        lift();
      }, HOLD);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  };

  const unlisten = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
  };

  const move = (e: PointerEvent) => {
    if (press?.pointer === e.pointerId && movedAway(press, e.clientX, e.clientY)) {
      if (press.timer === undefined) lift();
      else {
        release();
        unlisten();
      }
    }
    if (run?.pointer === e.pointerId) {
      run.x = e.clientX;
      run.y = e.clientY;
    }
  };

  const stop = (e: PointerEvent, cancelled: boolean) => {
    if (e.pointerId !== (run?.pointer ?? press?.pointer)) return;
    release();
    if (run) {
      end(cancelled);
      quiet();
    }
    unlisten();
  };
  const up = (e: PointerEvent) => stop(e, false);
  const cancel = (e: PointerEvent) => stop(e, true);

  const escape = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !run) return;
    e.preventDefault();
    e.stopPropagation();
    end(true);
    unlisten();
    window.addEventListener('pointerup', quiet, { once: true });
  };

  const lost = (e: PointerEvent) => {
    if (e.target === root) cancel(e);
  };
  const hold = (e: Event) => {
    if ((run || press?.timer !== undefined) && e.cancelable) e.preventDefault();
  };
  const scroll = (e: TouchEvent) => {
    if (run && e.cancelable) e.preventDefault();
  };
  const native = (e: Event) => e.preventDefault();

  root.addEventListener('pointerdown', down);
  root.addEventListener('lostpointercapture', lost);
  root.addEventListener('contextmenu', hold);
  root.addEventListener('dragstart', native);
  root.addEventListener('touchmove', scroll, { passive: false });
  window.addEventListener('keydown', escape, true);
  return () => {
    release();
    if (run) cancelAnimationFrame(run.frame);
    run = null;
    unlisten();
    clearTimeout(hush);
    unswallow();
    window.removeEventListener('pointerup', quiet);
    window.removeEventListener('keydown', escape, true);
    root.removeEventListener('pointerdown', down);
    root.removeEventListener('lostpointercapture', lost);
    root.removeEventListener('contextmenu', hold);
    root.removeEventListener('dragstart', native);
    root.removeEventListener('touchmove', scroll);
  };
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
