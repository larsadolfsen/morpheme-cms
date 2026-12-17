import { iconButtonClass } from '@theme/ui/IconButton';
import { blockBar, type BlockRow } from './blockBar';

const POINTED_MIN = 400;

let shown: { host: HTMLElement; el: HTMLElement } | null = null;
let pointedAt: { host: HTMLElement; el: HTMLElement } | null = null;
const drawn = new WeakMap<HTMLElement, unknown>();

const SHIFT = '--mo-editor-row-shift';

const clearOfBar = () => {
  if (!shown) return;
  const { host, el } = shown;
  host.style.removeProperty(SHIFT);
  const bar = document.querySelector('.mo-editor-tools')?.getBoundingClientRect();
  const card = host.querySelector(':scope > .mo-site-block-card')?.getBoundingClientRect();
  if (!bar || !card) return;
  const box = el.getBoundingClientRect();
  if (bar.bottom <= box.top) return;
  const below = card.bottom + (card.top - box.bottom);
  const shift =
    below >= bar.bottom && below + box.height <= innerHeight
      ? below - box.top
      : Math.min(bar.bottom - box.top, Math.max(0, card.height - box.height));
  if (shift) host.style.setProperty(SHIFT, `${shift}px`);
};

const close = (it: { host: HTMLElement; el: HTMLElement }) => {
  it.host.classList.remove('mo-site-block-has-row');
  it.host.style.removeProperty(SHIFT);
  it.el.remove();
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
    el.innerHTML = '<div class="mo-site-block-row-inner mo-toolbar mo-is-floating mo-is-standard"></div>';
    el.addEventListener('mousedown', (e) => e.preventDefault());
    (row.host.querySelector<HTMLElement>(':scope > .mo-site-block-card') ?? row.host).prepend(el);
    row.host.classList.add('mo-site-block-has-row');
    shown = { host: row.host, el };
    draw(el, row, state.name);
    clearOfBar();
    return;
  }
  draw(shown.el, row, state.name);
  clearOfBar();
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
if (typeof document !== 'undefined') {
  document.addEventListener('scroll', clearOfBar, { capture: true, passive: true });
  addEventListener('resize', clearOfBar);
}
