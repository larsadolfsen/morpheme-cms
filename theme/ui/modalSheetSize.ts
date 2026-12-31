import { animate } from 'motion';
import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { motionSpring } from '@morphemecms/cms/lib/motion';
import { modalRestAfterDrag, modalRestOnTap, modalStartHeight } from '@morphemecms/cms/lib/sheet-stops.mjs';

type Rest = 'start' | 'full';

export type ModalSheetSize = {
  managed: () => boolean;
  open: () => void;
  reset: () => void;
  stop: () => void;
};

export function modalSheetSize(dialog: HTMLDialogElement, panel: HTMLElement, close: () => void): ModalSheetSize {
  const handle = () => panel.querySelector<HTMLElement>('[data-bottom-sheet-handle]');
  const fits = dialog.matches('.mo-sheet__fit, .mo-sheet__full');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia(atLeast('medium'));
  const managed = () => !wide.matches;

  let sizes: { start: number; full: number } | undefined;
  let rests: Rest | undefined;
  let draggedAt = -Infinity;
  let anim: { stop: () => void } | undefined;
  let run = 0;

  const partAt = (e: Event, part: string) => {
    const el = e.target as Element;
    return el.closest('dialog') === dialog ? el.closest<HTMLElement>(part) : null;
  };

  function measure() {
    const was = { height: dialog.style.height, maxHeight: dialog.style.maxHeight };
    if (fits) {
      const full = panel.hasAttribute('data-full');
      const content = panel.querySelector(':scope > .mo-sheet__content');
      const scrolled = content?.scrollTop ?? 0;
      dialog.style.height = dialog.style.maxHeight = '';
      panel.toggleAttribute('data-full', false);
      const start = dialog.offsetHeight;
      panel.toggleAttribute('data-full', true);
      const measured = { start, full: dialog.offsetHeight };
      panel.toggleAttribute('data-full', full);
      Object.assign(dialog.style, was);
      if (content) content.scrollTop = scrolled;
      return measured;
    }
    dialog.style.height = 'auto';
    dialog.style.maxHeight = 'none';
    const natural = panel.querySelector('.mo-sheet__content iframe') ? Infinity : panel.offsetHeight;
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

  function settle(rest: Rest) {
    if (!sizes) return;
    rests = rest;
    const full = rest === 'full' || sizes.start >= sizes.full - 1;
    dialog.style.height = fits ? '' : `${sizes[rest]}px`;
    dialog.style.maxHeight = fits ? '' : 'var(--mo-comp-bottom-sheet-visual-height, none)';
    panel.toggleAttribute('data-full', fits ? rest === 'full' : full);
    handle()?.setAttribute('aria-expanded', String(full));
    delete panel.dataset.moving;
  }

  async function go(rest: Rest) {
    if (!sizes) return;
    const id = ++run;
    rests = rest;
    anim?.stop();
    const px = sizes[rest];
    const from = dialog.offsetHeight;
    if (reduce || from === px) return settle(rest);
    if (fits) Object.assign(dialog.style, { height: `${from}px`, maxHeight: 'none' });
    panel.dataset.moving = '';
    const animation = animate(dialog, { height: [from, px] }, motionSpring('spatial'));
    anim = animation;
    try {
      await animation;
    } catch {
      return;
    }
    if (id === run) settle(rest);
  }

  function open() {
    handle()?.toggleAttribute('inert', !managed());
    if (!managed()) return;
    sizes = measure();
    panel.setAttribute('data-sized', '');
    run++;
    panel.style.transform = '';
    settle('start');
  }

  function reset() {
    run++;
    anim?.stop();
    drag = pending = undefined;
    sizes = rests = undefined;
    handle()?.toggleAttribute('inert', !managed());
    for (const name of ['data-sized', 'data-full', 'data-moving']) panel.removeAttribute(name);
    dialog.style.height = '';
    dialog.style.maxHeight = '';
    handle()?.removeAttribute('aria-expanded');
    panel.style.transform = '';
  }

  let pending: { x: number; y: number } | undefined;
  let drag: { y: number; h: number; raw: number; last: { y: number; t: number }; v: number } | undefined;

  function begin(y: number, t: number) {
    run++;
    anim?.stop();
    const h = dialog.offsetHeight;
    if (fits) {
      sizes = measure();
      Object.assign(dialog.style, { height: `${h}px`, maxHeight: 'none' });
    }
    drag = { y, h, raw: h, last: { y, t }, v: 0 };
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

  function end(t: number) {
    pending = undefined;
    if (!drag || !sizes) return;
    draggedAt = performance.now();
    const { raw } = drag;
    const v = t - drag.last.t < 100 ? drag.v : 0;
    const below = Math.max(0, Math.min(sizes.start, drag.h) - raw);
    drag = undefined;
    const rest = modalRestAfterDrag(sizes.start, sizes.full, raw, v);
    if (rest === 'close') {
      delete panel.dataset.moving;
      close();
      if (!dialog.open) return;
    }
    if (reduce) panel.style.transform = '';
    else animate(panel, { y: [below, 0] }, motionSpring('spatial'));
    void go(rest === 'full' ? 'full' : 'start');
  }

  panel.addEventListener('pointerdown', (e) => {
    const bar = partAt(e, '[data-bottom-sheet-handle], .mo-sheet__header');
    if (!bar || !managed() || !sizes || e.button !== 0) return;
    if ((e.target as Element).closest('button, a') && !bar.matches('[data-bottom-sheet-handle]')) return;
    pending = { x: e.clientX, y: e.clientY };
    bar.setPointerCapture(e.pointerId);
  });
  panel.addEventListener('pointermove', (e) => {
    if ((!pending && !drag) || !partAt(e, '[data-bottom-sheet-handle], .mo-sheet__header')) return;
    if (!drag) {
      if (Math.abs(e.clientY - pending!.y) < 4) return;
      begin(e.clientY, e.timeStamp);
    }
    move(e.clientY, e.timeStamp);
  });
  for (const type of ['pointerup', 'pointercancel'])
    panel.addEventListener(type, (e) => {
      if (partAt(e, '[data-bottom-sheet-handle], .mo-sheet__header')) end(e.timeStamp);
    });

  panel.addEventListener('click', (e) => {
    if (!partAt(e, '[data-bottom-sheet-handle]') || e.timeStamp - draggedAt < 300 || !managed() || !sizes || !rests) return;
    if (fits) sizes = measure();
    void go(modalRestOnTap(sizes.start, sizes.full, sizes[rests]) === 'full' ? 'full' : 'start');
  });

  const contentPart = '.mo-sheet__container > .mo-sheet__content';
  const movesItself = (el: Element, content: Element, dy: number) => {
    for (let at: Element | null = el; at && at !== content; at = at.parentElement) {
      const { touchAction, overflowY } = getComputedStyle(at);
      if (touchAction === 'none') return true;
      const room = dy > 0 ? at.scrollTop : at.scrollHeight - at.clientHeight - at.scrollTop;
      if (/auto|scroll/.test(overflowY) && room > 1) return true;
    }
    return false;
  };
  panel.addEventListener(
    'touchstart',
    (e) => {
      const content = partAt(e, contentPart);
      if (content && managed() && sizes && e.touches.length === 1) pending = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    { passive: true },
  );
  panel.addEventListener(
    'touchmove',
    (e) => {
      const content = partAt(e, contentPart);
      if (!content || (!pending && !drag)) return;
      const { clientX: x, clientY: y } = e.touches[0];
      if (!drag) {
        const dy = y - pending!.y;
        if (e.defaultPrevented || Math.abs(x - pending!.x) > Math.max(4, Math.abs(dy))) {
          pending = undefined;
          return;
        }
        if (Math.abs(dy) < 4) return;
        const scrolls = panel.hasAttribute('data-full') || dialog.hasAttribute('data-keyboard');
        if (movesItself(e.target as Element, content, dy) || (scrolls && (dy < 0 || content.scrollTop > 0))) {
          pending = undefined;
          return;
        }
        if (dy > 0 && content.scrollTop > 0) {
          content.scrollTop -= dy;
          pending = { x, y };
          if (e.cancelable) e.preventDefault();
          return;
        }
        begin(y, e.timeStamp);
      }
      if (e.cancelable) e.preventDefault();
      move(y, e.timeStamp);
    },
    { passive: false },
  );
  for (const type of ['touchend', 'touchcancel'])
    panel.addEventListener(type, (e) => {
      if (partAt(e, contentPart)) end(e.timeStamp);
    });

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
    settle(full ? 'full' : 'start');
  };
  function gone() {
    wide.removeEventListener('change', onWide);
    removeEventListener('resize', onResize);
    grown.disconnect();
  }
  wide.addEventListener('change', onWide);
  addEventListener('resize', onResize);
  const grown = new ResizeObserver(() => 'moving' in panel.dataset || onResize());
  if (fits) grown.observe(panel);

  return { managed, open, reset, stop: gone };
}
