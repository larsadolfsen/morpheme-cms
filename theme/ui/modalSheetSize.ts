import { animate } from 'motion';
import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { modalRestAfterDrag, modalRestOnTap, modalStartHeight } from '@morphemecms/cms/lib/sheet-stops.mjs';

export type ModalSheetSize = {
  managed: () => boolean;
  open: () => void;
  reset: () => void;
};

export function modalSheetSize(dialog: HTMLDialogElement, panel: HTMLElement, close: () => void): ModalSheetSize {
  const content = panel.querySelector<HTMLElement>('.mo-is-bottom .mo-sheet__content');
  const handle = panel.querySelector<HTMLElement>('[data-bottom-sheet-handle]');
  const header = panel.querySelector<HTMLElement>('.mo-is-bottom .mo-sheet__header');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia(atLeast('medium'));
  const managed = () => !wide.matches;

  let sizes: { start: number; full: number } | undefined;
  let rests: number | undefined;
  let draggedAt = -Infinity;
  let anim: { stop: () => void } | undefined;
  let run = 0;

  function measure() {
    const was = { height: dialog.style.height, maxHeight: dialog.style.maxHeight };
    dialog.style.height = 'auto';
    dialog.style.maxHeight = 'none';
    const natural = content?.querySelector('iframe') ? Infinity : panel.offsetHeight;
    dialog.style.height = was.height;
    dialog.style.maxHeight = was.maxHeight;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--mo-comp-bottom-sheet-top-gap, 4.5rem)';
    dialog.append(probe);
    const topGap = probe.offsetHeight;
    probe.remove();
    const startAt = panel.dataset.start === 'full' ? 'full' : 'half';
    const full = modalStartHeight(natural, innerHeight, 'full', topGap);
    return { start: Math.min(full, modalStartHeight(natural, innerHeight, startAt, topGap)), full };
  }

  function settle(px: number) {
    rests = px;
    const full = !!sizes && px >= sizes.full - 1;
    dialog.style.height = `${px}px`;
    panel.toggleAttribute('data-full', full);
    handle?.setAttribute('aria-expanded', String(full));
    delete panel.dataset.moving;
  }

  async function go(px: number) {
    const id = ++run;
    rests = px;
    anim?.stop();
    const from = dialog.offsetHeight;
    if (reduce || from === px) return settle(px);
    panel.dataset.moving = '';
    const animation = animate(dialog, { height: [from, px] }, motionSpring('spatial'));
    anim = animation;
    try {
      await animation;
    } catch {
      return;
    }
    if (id === run) settle(px);
  }

  function open() {
    handle?.toggleAttribute('inert', !managed());
    if (!managed()) return;
    sizes = measure();
    panel.setAttribute('data-sized', '');
    dialog.style.maxHeight = 'var(--mo-comp-bottom-sheet-visual-height, none)';
    run++;
    settle(sizes.start);
  }

  function reset() {
    run++;
    anim?.stop();
    drag = pending = undefined;
    sizes = rests = undefined;
    handle?.toggleAttribute('inert', true);
    for (const name of ['data-sized', 'data-full', 'data-moving']) panel.removeAttribute(name);
    dialog.style.height = '';
    dialog.style.maxHeight = '';
    handle?.removeAttribute('aria-expanded');
    panel.style.transform = '';
  }

  let pending: { y: number } | undefined;
  let drag: { y: number; h: number; raw: number; last: { y: number; t: number }; v: number } | undefined;

  function begin(y: number, t: number) {
    run++;
    anim?.stop();
    drag = { y, h: dialog.offsetHeight, raw: dialog.offsetHeight, last: { y, t }, v: 0 };
    pending = undefined;
    panel.removeAttribute('data-full');
    panel.dataset.moving = '';
  }

  function move(y: number, t: number) {
    if (!drag || !sizes) return;
    drag.raw = Math.min(sizes.full, drag.h - (y - drag.y));
    const low = Math.min(sizes.start, drag.h);
    dialog.style.height = `${Math.max(low, drag.raw)}px`;
    panel.style.transform = drag.raw < low ? `translateY(${low - drag.raw}px)` : '';
    const dt = t - drag.last.t;
    if (dt > 0) drag.v = (drag.last.y - y) / dt;
    drag.last = { y, t };
  }

  function end() {
    pending = undefined;
    if (!drag || !sizes) return;
    draggedAt = performance.now();
    const { raw, v } = drag;
    drag = undefined;
    const rest = modalRestAfterDrag(sizes.start, sizes.full, raw, v);
    if (rest === 'close') {
      delete panel.dataset.moving;
      close();
      return;
    }
    if (reduce) panel.style.transform = '';
    else animate(panel, { y: 0 }, motionSpring('spatial'));
    go(rest === 'full' ? sizes.full : sizes.start);
  }

  for (const el of [handle, header]) {
    el?.addEventListener('pointerdown', (e) => {
      const target = e.target as Element;
      if (!managed() || !sizes || e.button !== 0 || (target.closest('button, a') && !target.closest('[data-bottom-sheet-handle]'))) return;
      pending = { y: e.clientY };
      el.setPointerCapture(e.pointerId);
    });
    el?.addEventListener('pointermove', (e) => {
      if (!pending && !drag) return;
      if (!drag) {
        if (Math.abs(e.clientY - pending!.y) < 4) return;
        begin(e.clientY, e.timeStamp);
      }
      move(e.clientY, e.timeStamp);
    });
    el?.addEventListener('pointerup', end);
    el?.addEventListener('pointercancel', end);
  }

  handle?.addEventListener('click', (e) => {
    if (e.timeStamp - draggedAt < 300 || !managed() || !sizes || rests === undefined) return;
    go(modalRestOnTap(sizes.start, sizes.full, rests) === 'full' ? sizes.full : sizes.start);
  });

  content?.addEventListener('touchstart', (e) => {
    if (managed() && sizes && e.touches.length === 1) pending = { y: e.touches[0].clientY };
  });
  content?.addEventListener(
    'touchmove',
    (e) => {
      if (!pending && !drag) return;
      const y = e.touches[0].clientY;
      if (!drag) {
        const dy = y - pending!.y;
        if (panel.hasAttribute('data-full')) {
          if (Math.abs(dy) < 4) return;
          if (dy < 0 || content.scrollTop > 0) {
            pending = undefined;
            return;
          }
        } else if (Math.abs(dy) < 4) return;
        begin(y, e.timeStamp);
      }
      if (e.cancelable) e.preventDefault();
      move(y, e.timeStamp);
    },
    { passive: false },
  );
  content?.addEventListener('touchend', end);
  content?.addEventListener('touchcancel', end);

  const onWide = () => {
    if (!dialog.isConnected) return gone();
    if (wide.matches) reset();
    else if (dialog.open) open();
  };
  const onResize = () => {
    if (!dialog.isConnected) return gone();
    if (!dialog.open || !managed() || !sizes || drag) return;
    const full = panel.hasAttribute('data-full');
    sizes = measure();
    settle(full ? sizes.full : sizes.start);
  };
  function gone() {
    wide.removeEventListener('change', onWide);
    removeEventListener('resize', onResize);
  }
  wide.addEventListener('change', onWide);
  addEventListener('resize', onResize);

  return { managed, open, reset };
}
