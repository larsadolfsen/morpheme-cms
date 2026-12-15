import { animate } from 'motion';
import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { defaultStates, nextOnTap, restAfterDrag, restingStops } from '@morphemecms/cms/lib/sheet-stops.mjs';
import { lightDismiss } from '@theme/ui/lightDismiss';
import { modalSheetSize } from '@theme/ui/modalSheetSize';
import type { BottomSheetState } from '@theme/ui/BottomSheet';

export type BottomSheetControls = { open: () => void; close: () => Promise<void> };
export type StandardBottomSheetControls = { state: () => BottomSheetState; set: (state: BottomSheetState) => Promise<void> };

export function followKeyboard(sheet: HTMLElement): () => void {
  const screen = window.visualViewport;
  if (!screen) return () => {};
  const style = sheet.style;
  const update = () => {
    const inset =
      screen.scale > 1.01 ? 0 : Math.max(0, Math.round(document.documentElement.clientHeight - screen.height - screen.offsetTop));
    if (inset) {
      style.setProperty('--mo-comp-bottom-sheet-keyboard-inset', `${inset}px`);
      style.setProperty('--mo-comp-bottom-sheet-visual-height', `${Math.round(screen.height)}px`);
      sheet.setAttribute('data-keyboard', '');
      requestAnimationFrame(() => {
        const field = document.activeElement;
        if (field instanceof HTMLElement && sheet.contains(field) && field.matches('input, textarea, [contenteditable]'))
          field.scrollIntoView({ block: 'nearest' });
      });
    } else {
      style.removeProperty('--mo-comp-bottom-sheet-keyboard-inset');
      style.removeProperty('--mo-comp-bottom-sheet-visual-height');
      sheet.removeAttribute('data-keyboard');
    }
  };
  update();
  screen.addEventListener('resize', update);
  screen.addEventListener('scroll', update);
  return () => {
    screen.removeEventListener('resize', update);
    screen.removeEventListener('scroll', update);
    style.removeProperty('--mo-comp-bottom-sheet-keyboard-inset');
    style.removeProperty('--mo-comp-bottom-sheet-visual-height');
    sheet.removeAttribute('data-keyboard');
  };
}

export function bottomSheet(sheet: HTMLDialogElement): BottomSheetControls {
  const panel = sheet.querySelector<HTMLElement>('[data-bottom-sheet-container]')!;
  const handle = sheet.querySelector<HTMLElement>('[data-bottom-sheet-handle]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia(atLeast('medium'));
  const kind = () =>
    !wide.matches ? 'sheet' : panel.dataset.wide === 'side-sheet' ? 'side-sheet' : panel.dataset.wide === 'sheet' ? 'sheet' : 'dialog';
  const away = () => (getComputedStyle(sheet).direction === 'rtl' ? '-100%' : '100%');
  const enter = () => {
    const k = kind();
    return k === 'dialog' ? { opacity: [0, 1], scale: [0.98, 1] } : k === 'side-sheet' ? { x: [away(), '0%'] } : { y: ['100%', '0%'] };
  };
  const leave = () => {
    const k = kind();
    return k === 'dialog' ? { opacity: 0, scale: 0.98 } : k === 'side-sheet' ? { x: away() } : { y: '100%' };
  };
  let closing = false;
  const size = modalSheetSize(sheet, panel, () => void close());
  followKeyboard(sheet);

  function open() {
    if (sheet.open) return;
    sheet.showModal();
    document.documentElement.style.overflow = 'hidden';
    size.open();
    if (reduce) return;
    animate(panel, enter(), motionSpring('spatial'));
  }

  async function close() {
    if (!sheet.open || closing) return;
    closing = true;
    if (!reduce) await animate(panel, leave(), motionSpring('spatial', 'fast'));
    sheet.close();
    panel.style.transform = '';
    panel.style.opacity = '';
    size.reset();
    document.documentElement.style.overflow = '';
    closing = false;
  }

  sheet.querySelector('[data-bottom-sheet-close]')?.addEventListener('click', close);
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  lightDismiss(sheet, close);

  let startY = 0;
  let dragging = false;
  handle?.addEventListener('pointerdown', (e) => {
    if (size.managed()) return;
    dragging = true;
    startY = e.clientY;
    handle.setPointerCapture(e.pointerId);
  });
  handle?.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dy = Math.max(0, e.clientY - startY);
    panel.style.transform = `translateY(${dy}px)`;
  });
  const endDrag = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    const dy = Math.max(0, e.clientY - startY);
    if (dy > 120) close();
    else if (reduce) panel.style.transform = '';
    else animate(panel, { y: 0 }, motionSpring('spatial'));
  };
  handle?.addEventListener('pointerup', endDrag);
  handle?.addEventListener('pointercancel', endDrag);

  return { open, close };
}

const standardSheets = new WeakMap<HTMLElement, StandardBottomSheetControls>();

export function standardBottomSheet(sheet: HTMLElement): StandardBottomSheetControls {
  const known = standardSheets.get(sheet);
  if (known) return known;
  const handle = sheet.querySelector<HTMLElement>('[data-bottom-sheet-handle]');
  const header = sheet.querySelector<HTMLElement>('[data-bottom-sheet-header]');
  const closeButton = sheet.querySelector<HTMLElement>('[data-bottom-sheet-close]');
  const resizeButton = sheet.querySelector<HTMLElement>('[data-bottom-sheet-resize]');
  const collapseButton = sheet.querySelector<HTMLElement>('[data-bottom-sheet-collapse]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = () => (sheet.dataset.state as BottomSheetState | undefined) ?? 'collapsed';
  const wideQuery = matchMedia(atLeast('medium'));
  const asSideSheet = () => wideQuery.matches && sheet.dataset.wide === 'side-sheet';

  function heightIn(s: BottomSheetState) {
    if (s === 'hidden') return 0;
    const was = { state: sheet.dataset.state, height: sheet.style.height };
    sheet.style.height = '';
    sheet.dataset.state = s;
    const px = sheet.offsetHeight;
    sheet.dataset.state = was.state;
    sheet.style.height = was.height;
    return px;
  }
  const states = (sheet.dataset.states?.split(' ').filter(Boolean) as BottomSheetState[] | undefined) ?? defaultStates(!!closeButton);
  const stops = () =>
    restingStops({ collapsed: heightIn('collapsed'), 'half-expanded': heightIn('half-expanded'), expanded: heightIn('expanded') }, states);
  const lowest = () => stops().find((stop) => stop.state !== 'hidden')?.state ?? 'collapsed';
  function settleFull(s: BottomSheetState) {
    const max = parseFloat(getComputedStyle(sheet).maxHeight);
    sheet.toggleAttribute('data-full', s === 'expanded' && max > 0 && sheet.offsetHeight >= max - 1);
  }
  const settleResize = (s: BottomSheetState) => resizeButton?.setAttribute('aria-expanded', String(s !== 'hidden' && s !== lowest()));
  const shown = (s: BottomSheetState) => {
    sheet.dataset.state = s;
    sheet.style.height = '';
    handle?.setAttribute('aria-expanded', String(s === 'half-expanded' || s === 'expanded'));
    settleResize(s);
    settleFull(s);
  };

  async function set(to: BottomSheetState) {
    if (asSideSheet()) {
      sheet.dataset.state = to;
      return;
    }
    const from = state() === 'hidden' ? 0 : sheet.offsetHeight;
    const height = heightIn(to);
    if (reduce || from === height) return shown(to);
    sheet.dataset.state = 'expanded';
    sheet.dataset.moving = '';
    await animate(sheet, { height: [from, height] }, motionSpring('spatial'));
    delete sheet.dataset.moving;
    shown(to);
  }

  let drag: { y: number; height: number; min: number; max: number; last: { y: number; t: number }; v: number } | undefined;
  let dragged = false;
  let afterDrag = false;
  const down = (e: PointerEvent) => {
    const target = e.target as Element;
    if (asSideSheet() || e.button !== 0 || (target.closest('button, a') && target.closest('[data-bottom-sheet-handle]') === null)) return;
    const list = stops();
    drag = {
      y: e.clientY,
      height: sheet.offsetHeight,
      min: list[0].height,
      max: list.at(-1)!.height,
      last: { y: e.clientY, t: e.timeStamp },
      v: 0,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!drag || asSideSheet()) return;
    const dy = e.clientY - drag.y;
    if (!dragged && Math.abs(dy) < 4) return;
    if (!dragged) {
      dragged = true;
      sheet.dataset.state = 'expanded';
      sheet.dataset.moving = '';
    }
    sheet.style.height = `${Math.max(drag.min, Math.min(drag.max, drag.height - dy))}px`;
    const dt = e.timeStamp - drag.last.t;
    if (dt > 0) drag.v = (drag.last.y - e.clientY) / dt;
    drag.last = { y: e.clientY, t: e.timeStamp };
  };
  const up = () => {
    if (!drag) return;
    const { v } = drag;
    drag = undefined;
    if (!dragged) return;
    dragged = false;
    afterDrag = true;
    setTimeout(() => (afterDrag = false));
    delete sheet.dataset.moving;
    const height = sheet.offsetHeight;
    const list = stops();
    set(restAfterDrag(list, height, v));
  };
  for (const el of [handle, header]) {
    el?.addEventListener('pointerdown', down);
    el?.addEventListener('pointermove', move);
    el?.addEventListener('pointerup', up);
    el?.addEventListener('pointercancel', up);
  }
  handle?.addEventListener('click', () => {
    if (afterDrag || asSideSheet()) return;
    set(nextOnTap(stops(), state()));
  });
  resizeButton?.addEventListener('click', () => asSideSheet() || set(nextOnTap(stops(), state())));
  collapseButton?.addEventListener('click', async () => {
    if (asSideSheet()) return;
    await set(lowest());
    if (!collapseButton.contains(document.activeElement) && document.activeElement !== document.body) return;
    const next = handle ?? resizeButton ?? sheet;
    if (next === sheet && !sheet.hasAttribute('tabindex')) sheet.tabIndex = -1;
    next.focus();
  });
  closeButton?.addEventListener('click', () => asSideSheet() || set('hidden'));
  settleResize(state());
  settleFull(state());
  const onResize = () => {
    if (!sheet.isConnected) {
      removeEventListener('resize', onResize);
      wideQuery.removeEventListener('change', onWide);
      return;
    }
    if (asSideSheet()) return;
    settleResize(state());
    settleFull(state());
  };
  const onWide = () => {
    if (!sheet.isConnected) return onResize();
    drag = undefined;
    dragged = false;
    delete sheet.dataset.moving;
    sheet.style.height = '';
    if (asSideSheet()) {
      sheet.removeAttribute('data-full');
      return;
    }
    handle?.setAttribute('aria-expanded', String(state() === 'half-expanded' || state() === 'expanded'));
    settleResize(state());
    settleFull(state());
  };
  addEventListener('resize', onResize);
  wideQuery.addEventListener('change', onWide);

  const controls = { state, set };
  standardSheets.set(sheet, controls);
  return controls;
}
