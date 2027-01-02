import { HOLD, canPress, edgeScroll, movedAway } from '../long-press/longPressRules.mjs';

/** What scrolls while a part is dragged near its edges, in the pointer's own coordinates. */
export type Scroller = { at: () => number; by: (step: number) => void; bounds: () => { top: number; bottom: number } };

export type DragOptions = {
  /** The part under the pointer, and whether the pointer is on its handle; null when nothing can be picked up there. */
  grip: (target: Element) => { id: string; handle: boolean } | null;
  lift: (id: string) => Scroller;
  /** How far the pointer and the scrolling have moved the part. */
  follow: (dx: number, dy: number) => void;
  drop: (cancelled: boolean) => void;
};

type Press = { id: string; pointer: number; x: number; y: number; timer?: ReturnType<typeof setTimeout> };
type Run = {
  pointer: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  scroller: Scroller;
  scroll: number;
  frame: number;
  drawn: string;
};

/** Picks up a part of `root` after a long press of a finger or a pen, or by its handle, and follows the pointer until it's released.
 * Escape in one of the `windows` puts it back. */
export function dragGesture(
  root: HTMLElement,
  { grip, lift, follow, drop }: DragOptions,
  windows: Window[] = [root.ownerDocument.defaultView!],
) {
  const view = root.ownerDocument.defaultView!;
  let press: Press | null = null;
  let run: Run | null = null;
  let hush: ReturnType<typeof setTimeout> | undefined;

  const tick = () => {
    if (!run) return;
    const { top, bottom } = run.scroller.bounds();
    const step = edgeScroll(run.y, top, bottom);
    if (step) run.scroller.by(step);
    const [dx, dy] = [run.x - run.startX, run.y - run.startY + run.scroller.at() - run.scroll];
    if (run.drawn !== `${dx} ${dy}`) follow(dx, dy);
    run.drawn = `${dx} ${dy}`;
    run.frame = view.requestAnimationFrame(tick);
  };

  const swallow = (e: MouseEvent) => {
    if (!e.detail) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const unswallow = () => view.removeEventListener('click', swallow, true);
  const quiet = () => {
    hush = setTimeout(unswallow, 100);
  };

  const release = () => {
    clearTimeout(press?.timer);
    press = null;
  };

  const pickUp = () => {
    if (!press) return;
    const { id, pointer, x, y } = press;
    release();
    const scroller = lift(id);
    run = { pointer, startX: x, startY: y, x, y, scroller, scroll: scroller.at(), frame: 0, drawn: '' };
    root.setPointerCapture(pointer);
    view.addEventListener('click', swallow, true);
    run.frame = view.requestAnimationFrame(tick);
  };

  const end = (cancelled: boolean) => {
    if (!run) return;
    const { frame, pointer } = run;
    view.cancelAnimationFrame(frame);
    run = null;
    if (root.hasPointerCapture(pointer)) root.releasePointerCapture(pointer);
    drop(cancelled);
  };

  const down = (e: PointerEvent) => {
    if (run || press || e.button !== 0) return;
    clearTimeout(hush);
    unswallow();
    const held = grip(e.target as Element);
    if (!held || (!held.handle && !canPress(e.pointerType, e.isPrimary))) return;
    press = { id: held.id, pointer: e.pointerId, x: e.clientX, y: e.clientY };
    if (held.handle) {
      e.preventDefault();
      root.setPointerCapture(e.pointerId);
    } else
      press.timer = setTimeout(() => {
        navigator.vibrate?.(10);
        pickUp();
      }, HOLD);
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', cancel);
  };

  const unlisten = () => {
    view.removeEventListener('pointermove', move);
    view.removeEventListener('pointerup', up);
    view.removeEventListener('pointercancel', cancel);
  };

  const move = (e: PointerEvent) => {
    if (press?.pointer === e.pointerId && movedAway(press, e.clientX, e.clientY)) {
      if (press.timer === undefined) pickUp();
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
    view.addEventListener('pointerup', quiet, { once: true });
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
  for (const each of windows) each.addEventListener('keydown', escape, true);
  return () => {
    release();
    if (run) view.cancelAnimationFrame(run.frame);
    run = null;
    unlisten();
    clearTimeout(hush);
    unswallow();
    view.removeEventListener('pointerup', quiet);
    for (const each of windows) each.removeEventListener('keydown', escape, true);
    root.removeEventListener('pointerdown', down);
    root.removeEventListener('lostpointercapture', lost);
    root.removeEventListener('contextmenu', hold);
    root.removeEventListener('dragstart', native);
    root.removeEventListener('touchmove', scroll);
  };
}
