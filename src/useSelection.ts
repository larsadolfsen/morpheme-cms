import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { keyAction, neighbourKey, pruneKeys, rangeKeys, selectAllKeys, setRange, toggleKey } from './selectionRules.mjs';
import { edgeScroll } from '@theme/behaviors/long-press/longPressRules.mjs';

const typing = (el: Element | null) => !!el?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
const modalOpen = () => {
  try {
    return !!document.querySelector('dialog:modal');
  } catch {
    return false;
  }
};

export function useSelection({
  order,
  enabled = true,
  spaceStarts = false,
  primary = false,
  root,
}: {
  order: string[];
  enabled?: boolean;
  spaceStarts?: boolean;
  primary?: boolean;
  root?: RefObject<Element | null>;
}) {
  const id = useId();
  const [picked, setPicked] = useState<string[]>([]);
  const keys: string[] = useMemo(() => (enabled ? pruneKeys(picked, order) : []), [picked, order, enabled]);
  const selecting = enabled && keys.length > 0;
  const last = useRef<string | undefined>(undefined);
  const refocus = useRef<number | null>(null);
  const latest = useRef({ keys, order, selecting });
  latest.current = { keys, order, selecting };

  const rows = () => [...document.querySelectorAll<HTMLElement>('[data-selection]')].filter((r) => r.dataset.selection === id);
  const focusRow = (key: string | undefined) => {
    if (key !== undefined)
      requestAnimationFrame(() =>
        rows()
          .find((r) => r.dataset.selectionKey === key)
          ?.focus(),
      );
  };

  const dragTo = useRef<{ on: boolean; key: string | undefined } | null>(null);

  const toggle = useCallback((key: string) => {
    last.current = key;
    setPicked((p) => toggleKey(pruneKeys(p, latest.current.order), key));
  }, []);
  const clear = useCallback(() => {
    setPicked([]);
    focusRow(last.current);
  }, []);
  const selectAll = useCallback(() => setPicked(selectAllKeys(latest.current.order)), []);
  const unselectAll = useCallback(() => setPicked([]), []);
  const removed = useCallback(() => {
    const first = Math.min(...latest.current.keys.map((k: string) => latest.current.order.indexOf(k)).filter((i: number) => i >= 0));
    refocus.current = Number.isFinite(first) ? first : null;
    setPicked([]);
  }, []);

  const drag = useCallback(
    (x: number, y: number) => {
      const to = dragTo.current;
      if (!to) return;
      const el = document.elementFromPoint(x, y);
      const over = el?.closest<HTMLElement>('[data-selection]');
      const key = over && over.dataset.selection === id ? over.dataset.selectionKey : undefined;
      if (key !== undefined && key !== to.key) {
        const from = to.key;
        to.key = key;
        last.current = key;
        setPicked((p) => setRange(pruneKeys(p, latest.current.order), latest.current.order, from, key, to.on));
      }
      const any = over ?? document.querySelector<HTMLElement>(`[data-selection="${id}"]`);
      let box: HTMLElement | null = null;
      for (let up = any?.parentElement; up && up !== document.body; up = up.parentElement)
        if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up.scrollHeight > up.clientHeight) {
          box = up;
          break;
        }
      const bounds = box ? box.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const step = edgeScroll(y, bounds.top, bounds.bottom);
      if (step) (box ?? window).scrollBy(0, step);
    },
    [id],
  );

  useEffect(() => {
    if (refocus.current === null) return;
    const at = refocus.current;
    refocus.current = null;
    const list = rows();
    list[Math.min(at, list.length - 1)]?.focus();
  }, [order]);

  useEffect(() => {
    if (!enabled || !selecting || root) return;
    history.pushState({ ...history.state, selection: true }, '');
    const onPop = () => {
      if (!(history.state as { selection?: boolean } | null)?.selection) clear();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if ((history.state as { selection?: boolean } | null)?.selection) history.back();
    };
  }, [enabled, selecting, root, clear]);

  useEffect(() => {
    if (!enabled) return;
    const inScope = (target: EventTarget | null) => target instanceof Element && (root ? !!root.current?.contains(target) : !modalOpen());
    const rowOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-selection]') : null);
    const own = (row: HTMLElement | null) => (row && row.dataset.selection === id ? row : null);
    const range = (to: string) => {
      const from = last.current;
      last.current = to;
      setPicked((p) => rangeKeys(pruneKeys(p, latest.current.order), latest.current.order, from, to));
    };

    const onKey = (e: KeyboardEvent) => {
      if (!inScope(e.target) || (e.defaultPrevented && e.key !== 'Escape')) return;
      const row = own(rowOf(e.target));
      const action = keyAction(e, {
        selecting: latest.current.selecting || primary,
        onRow: !!row && !typing(e.target as Element),
        spaceStarts,
      });
      if (!action) return;
      if (action === 'clear') {
        clear();
        return;
      }
      if (typing(e.target as Element)) return;
      e.preventDefault();
      if (action === 'all') return selectAll();
      const key = row?.dataset.selectionKey;
      if (key === undefined) return;
      if (action === 'toggle') return toggle(key);
      const next = neighbourKey(latest.current.order, key, action === 'range-next' ? 1 : -1);
      if (next === undefined) return;
      if (!latest.current.keys.includes(key)) toggle(key);
      range(next);
      focusRow(next);
    };
    const onClick = (e: MouseEvent) => {
      if (!e.shiftKey || !inScope(e.target)) return;
      const row = own(rowOf(e.target));
      const key = row?.dataset.selectionKey;
      if (key === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      range(key);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick, true);
    };
  }, [enabled, root, id, clear, selectAll, toggle, spaceStarts, primary]);

  const row = (key: string) =>
    enabled
      ? {
          selectable: true,
          selecting: selecting || primary,
          selected: keys.includes(key),
          onSelectedChange: () => {
            dragTo.current = { on: !latest.current.keys.includes(key), key };
            toggle(key);
          },
          onSelectDrag: drag,
          'data-selection': id,
          'data-selection-key': key,
        }
      : {};

  return { keys, count: keys.length, selecting, row, clear, selectAll, unselectAll, removed, total: order.length };
}
