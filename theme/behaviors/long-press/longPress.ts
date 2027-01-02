import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { HOLD, canPress, clickAfter, movedAway, secondFinger } from './longPressRules.mjs';

export function useLongPress(action: (() => void) | undefined, tapToo = false, onDrag?: (x: number, y: number) => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const latest = useRef(action);
  latest.current = action;
  const drag = useRef(onDrag);
  drag.current = onDrag;
  const holding = useRef<{ x: number; y: number; frame: number; end: () => void } | null>(null);
  const block = useRef<((e: TouchEvent) => void) | null>(null);
  const unblock = () => {
    if (block.current) document.removeEventListener('touchmove', block.current, true);
    block.current = null;
  };
  const endDrag = () => {
    holding.current?.end();
    holding.current = null;
    unblock();
  };

  const stop = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    start.current = null;
  };
  useEffect(
    () => () => {
      stop();
      endDrag();
    },
    [],
  );

  if (!action) return undefined;
  return {
    draggable: false,
    onPointerDown: (e: PointerEvent) => {
      if (secondFinger(e.pointerType, e.isPrimary, !!start.current)) {
        clearTimeout(timer.current);
        timer.current = undefined;
        start.current = null;
        fired.current = true;
        navigator.vibrate?.(10);
        latest.current?.();
        return;
      }
      fired.current = false;
      if (!canPress(e.pointerType, e.isPrimary)) return;
      start.current = { x: e.clientX, y: e.clientY };
      clearTimeout(timer.current);
      unblock();
      if (drag.current) {
        block.current = (t: TouchEvent) => {
          if (holding.current && t.cancelable) t.preventDefault();
        };
        document.addEventListener('touchmove', block.current, { passive: false, capture: true });
      }
      const id = e.pointerId;
      timer.current = setTimeout(() => {
        fired.current = true;
        navigator.vibrate?.(10);
        latest.current?.();
        const from = start.current;
        start.current = null;
        if (!drag.current || !from) return unblock();
        const now = { x: from.x, y: from.y, frame: 0, end: () => {} };
        const move = (m: globalThis.PointerEvent) => {
          if (m.pointerId !== id) return;
          now.x = m.clientX;
          now.y = m.clientY;
          drag.current?.(now.x, now.y);
        };
        const up = (u: globalThis.PointerEvent) => {
          if (u.pointerId === id) endDrag();
        };
        const tick = () => {
          drag.current?.(now.x, now.y);
          now.frame = requestAnimationFrame(tick);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        now.frame = requestAnimationFrame(tick);
        now.end = () => {
          cancelAnimationFrame(now.frame);
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
        };
        holding.current = now;
      }, HOLD);
    },
    onPointerMove: (e: PointerEvent) => {
      if (movedAway(start.current, e.clientX, e.clientY)) stop();
    },
    onPointerUp: () => {
      stop();
      if (fired.current) {
        const end = new AbortController();
        const { signal } = end;
        window.addEventListener(
          'click',
          (e) => {
            e.preventDefault();
            e.stopPropagation();
            fired.current = false;
          },
          { capture: true, once: true, signal },
        );
        window.addEventListener('pointerdown', () => end.abort(), { capture: true, once: true, signal });
        setTimeout(() => end.abort(), 300);
      }
      if (!holding.current) unblock();
    },
    onPointerCancel: () => {
      stop();
      if (!holding.current) unblock();
    },
    onPointerLeave: stop,
    onContextMenu: (e: MouseEvent) => {
      if (start.current || fired.current) e.preventDefault();
    },
    onClickCapture: (e: MouseEvent) => {
      const what = clickAfter(fired.current, tapToo);
      if (what === 'pass') return;
      e.preventDefault();
      e.stopPropagation();
      if (what === 'select') latest.current?.();
      fired.current = false;
    },
  };
}
