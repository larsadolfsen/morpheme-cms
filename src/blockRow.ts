import { motionReduced, motionTiming } from '../lib/motion';
import { iconButtonClass } from '@theme/ui/IconButton';
import { blockBar, type BlockRow } from './blockBar';

const POINTED_MIN = 400;

const SIZE = 48;

let shown: { host: HTMLElement; el: HTMLElement } | null = null;
let pointedAt: { host: HTMLElement; el: HTMLElement } | null = null;
const drawn = new WeakMap<HTMLElement, unknown>();

const anchorOf = (host: HTMLElement) =>
  host.querySelector<HTMLElement>(':scope > .mo-site-block-card > .mo-site-block-preview') ??
  host.querySelector<HTMLElement>(':scope > .mo-site-block-card');

const scrollerOf = (el: HTMLElement) => {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
  return null;
};

let holding: { anchor: HTMLElement; top: number; el: HTMLElement } | null = null;
const SCROLLING = ['touchmove', 'wheel'] as const;
const letGo = () => {
  holding = null;
  for (const type of SCROLLING) removeEventListener(type, letGo);
};
const adjust = () => {
  if (!holding) return;
  if (!holding.anchor.isConnected) return letGo();
  const by = holding.anchor.getBoundingClientRect().top - holding.top;
  if (Math.abs(by) < 0.5) return;
  const box = scrollerOf(holding.anchor);
  if (box) box.scrollBy({ top: by, behavior: 'instant' });
  else window.scrollBy({ top: by, behavior: 'instant' });
};
const hold = (anchor: HTMLElement | null, top: number | undefined, el: HTMLElement) => {
  if (!anchor || top === undefined) return;
  holding = { anchor, top, el };
  for (const type of SCROLLING) addEventListener(type, letGo, { passive: true, once: true });
  adjust();
  const step = () => {
    if (holding?.el !== el) return;
    adjust();
    if (el.getAnimations().length) requestAnimationFrame(step);
    else letGo();
  };
  requestAnimationFrame(step);
};

const grow = (el: HTMLElement, from: number, to: number, done?: () => void) => {
  const opening = to > 0;
  const current = parseFloat(getComputedStyle(el).marginBlockStart) || 0;
  for (const running of el.getAnimations()) running.cancel();
  el.style.height = `${to}px`;
  el.style.marginBlockStart = opening ? '' : '0px';
  const pulled = opening ? parseFloat(getComputedStyle(el).marginBlockStart) || 0 : 0;
  if (motionReduced() || from === to) return done?.();
  el.classList.add('mo-site-block-row-moving');
  const run = el.animate(
    [
      { height: `${from}px`, marginBlockStart: `${opening && from === 0 ? 0 : current}px` },
      { height: `${to}px`, marginBlockStart: `${pulled}px` },
    ],
    motionTiming('spatial', 'fast'),
  );
  const end = () => {
    el.classList.remove('mo-site-block-row-moving');
    done?.();
  };
  run.finished.then(end, () => {});
};

const close = (it: { host: HTMLElement; el: HTMLElement }) => {
  const { el } = it;
  const now = el.getBoundingClientRect().height;
  const anchor = anchorOf(it.host);
  const top = anchor?.getBoundingClientRect().top;
  it.host.classList.remove('mo-site-block-has-row');
  el.setAttribute('inert', '');
  grow(el, now, 0, () => el.remove());
  hold(anchor, top, el);
};

function draw(el: HTMLElement, row: BlockRow, name: string) {
  if (drawn.get(el) === row) return;
  drawn.set(el, row);
  el.setAttribute('aria-label', name);
  const inner = el.querySelector<HTMLElement>('.mo-site-block-row-inner')!;
  inner.replaceChildren(
    ...row.items.map((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = iconButtonClass('standard', 'small');
      button.dataset.row = item.kind;
      button.setAttribute('aria-label', item.label);
      if (item.disabled) {
        button.setAttribute('aria-disabled', 'true');
        button.setAttribute('aria-description', item.disabled.reason);
        button.title = item.disabled.reason;
      } else button.title = item.label;
      button.innerHTML = item.icon;
      button.addEventListener('mousedown', (e) => e.preventDefault());
      button.addEventListener('click', (e) => !item.disabled && item.action(e.detail === 0));
      return button;
    }),
  );
}

let held = false;
if (typeof document !== 'undefined') {
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target instanceof Element && e.target.closest('.mo-site-block-handle')) held = true;
    },
    true,
  );
  const release = () => {
    if (!held) return;
    held = false;
    setTimeout(sync);
  };
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
}

function syncActive() {
  const state = blockBar.get();
  const row = state?.row;
  if (shown && (!row || row.host !== shown.host)) {
    if (held) return;
    close(shown);
    shown = null;
  }
  if (!state || !row || row.items.length === 0) return;
  if (!shown) {
    const el = document.createElement('div');
    el.className = 'mo-site-block-row';
    el.setAttribute('role', 'group');
    el.innerHTML = '<div class="mo-site-block-row-inner"></div>';
    const anchor = anchorOf(row.host);
    const top = anchor?.getBoundingClientRect().top;
    (row.host.querySelector<HTMLElement>(':scope > .mo-site-block-card') ?? row.host).prepend(el);
    row.host.classList.add('mo-site-block-has-row');
    shown = { host: row.host, el };
    draw(el, row, state.name);
    grow(el, 0, SIZE);
    hold(anchor, top, el);
    return;
  }
  draw(shown.el, row, state.name);
}

function syncPointed() {
  const row = blockBar.pointed();
  const card = row?.host.querySelector<HTMLElement>(':scope > .mo-site-block-card');
  const want = row && row.items.length && row.host !== shown?.host && (card?.clientWidth ?? 0) >= POINTED_MIN ? row : null;
  if (pointedAt && pointedAt.host !== want?.host) {
    pointedAt.host.classList.remove('mo-site-block-has-hover');
    pointedAt.el.remove();
    pointedAt = null;
  }
  if (!want) return;
  if (!pointedAt) {
    const el = document.createElement('div');
    el.className = 'mo-site-block-row mo-site-block-row-hover';
    el.setAttribute('role', 'group');
    el.innerHTML = '<div class="mo-site-block-row-inner"></div>';
    (want.host.querySelector<HTMLElement>(':scope > .mo-site-block-card') ?? want.host).prepend(el);
    want.host.classList.add('mo-site-block-has-hover');
    pointedAt = { host: want.host, el };
  }
  const owner = want.host.querySelector(':scope > .mo-site-block-card');
  draw(
    pointedAt.el,
    want,
    owner?.querySelector(':scope > .mo-site-block-card-button')?.getAttribute('aria-label') ?? owner?.getAttribute('aria-label') ?? '',
  );
  if (covers(pointedAt.el, want.host)) {
    pointedAt.host.classList.remove('mo-site-block-has-hover');
    pointedAt.el.remove();
    pointedAt = null;
  }
}

function covers(row: HTMLElement, host: HTMLElement) {
  const card = host.querySelector<HTMLElement>(':scope > .mo-site-block-card');
  const inner = row.querySelector<HTMLElement>('.mo-site-block-row-inner')?.getBoundingClientRect();
  if (!card || !inner) return false;
  const under = (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    return box.left < inner.right && box.right > inner.left && box.top < inner.bottom && box.bottom > inner.top;
  };
  const items = [...card.querySelectorAll<HTMLElement>('[data-row]')].filter(
    (item) => !row.contains(item) && item.getBoundingClientRect().width < card.clientWidth * 0.9,
  );
  const controls = [...card.querySelectorAll<HTMLElement>('button, a[href], summary, .mo-list__item-expand-icon')].filter(
    (el) => !row.contains(el) && !el.closest('.mo-site-block-handle') && !el.matches('.mo-site-block-card-button'),
  );
  return [...items, ...controls].some(under);
}

function sync() {
  syncActive();
  syncPointed();
}

blockBar.subscribe(sync);
