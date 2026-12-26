import { iconButtonClass } from '@theme/ui/IconButton';
import { blockBar, type BlockBarState, type BlockRow } from './blockBar';
import { floatsAbove } from './blockActionList';
import { svgHtml } from '../lib/svg.mjs';
import { selectAllBlocksIcon } from './blockHandleIcon';
import { barIcons } from './contextualMenu';

const POINTED_MIN = 400;

let shown: { host: HTMLElement; el: HTMLElement; item?: () => HTMLElement | null } | null = null;
let pointedAt: { host: HTMLElement; el: HTMLElement } | null = null;
const drawn = new WeakMap<HTMLElement, { key: string; items: Tool[] }>();

const SHIFT = '--mo-editor-row-shift';
const PLACE = '--mo-editor-row-place';

const clearOfBar = () => {
  if (!shown) return;
  const { host, el, item } = shown;
  host.style.removeProperty(SHIFT);
  host.style.removeProperty(PLACE);
  const bar = document.querySelector('.mo-editor-tools')?.getBoundingClientRect();
  const card = host.querySelector(':scope > .mo-site-block-card')?.getBoundingClientRect();
  if (!bar || !card) return;
  const base = el.getBoundingClientRect();
  const gap = card.top - base.bottom;
  const shiftFor = (anchor: { top: number; bottom: number; height: number }, top: number) => {
    if (bar.bottom <= top) return 0;
    const below = anchor.bottom + gap;
    return below >= bar.bottom && below + base.height <= innerHeight
      ? below - top
      : Math.min(bar.bottom - top, Math.max(0, anchor.height - base.height));
  };
  const own = shiftFor(card, base.top);
  if (own) host.style.setProperty(SHIFT, `${own}px`);
  const target = item?.();
  if (!target) return void (own && host.style.setProperty(PLACE, `${own}px`));
  const at = target.getBoundingClientRect();
  const offset = at.top - card.top;
  const moved = shiftFor(at, base.top + offset);
  host.style.setProperty(PLACE, `${offset + moved}px`);
};

const close = (it: { host: HTMLElement; el: HTMLElement }) => {
  it.host.classList.remove('mo-site-block-has-row');
  it.host.style.removeProperty(SHIFT);
  it.host.style.removeProperty(PLACE);
  it.el.remove();
};

type Tool = {
  kind: string;
  icon: string;
  label: string;
  action: (keyboard: boolean) => void;
  disabled?: { reason: string };
  pressed?: boolean;
};

const toolsOf = (state: BlockBarState): Tool[] =>
  (floatsAbove(state.actions) ? state.actions : [])
    .filter((a) => barIcons[a.kind])
    .map((a) => ({
      kind: a.kind,
      icon: barIcons[a.kind],
      label: a.label,
      action: () => a.action(),
      disabled: a.disabled ? { reason: a.reason ?? a.label } : undefined,
      pressed: a.pressed,
    }));

function toolsFor(state: BlockBarState, row: BlockRow): Tool[] {
  const tools = toolsOf(state);
  if (state.level === 'item' && state.selectBlock && tools.length)
    return [
      ...tools,
      { kind: 'select-block', icon: selectAllBlocksIcon, label: state.selectBlock.label, action: state.selectBlock.action },
    ];
  return [...tools, ...row.items];
}

function draw(el: HTMLElement, row: { items: Tool[] }, name: string) {
  const key = JSON.stringify([name, row.items.map((i) => [i.kind, i.label, i.icon, i.disabled?.reason, i.pressed])]);
  const before = drawn.get(el);
  const current = { key, items: row.items };
  drawn.set(el, current);
  if (before?.key === key) return;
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
      if (item.pressed !== undefined) button.setAttribute('aria-pressed', String(item.pressed));
      button.innerHTML = svgHtml(item.icon, 20);
      button.addEventListener('mousedown', (e) => e.preventDefault());
      button.addEventListener('click', (e) => {
        const live = drawn.get(el)?.items.find((i) => i.kind === item.kind) ?? item;
        if (!live.disabled) live.action(e.detail === 0);
      });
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
  if (!state || !row || row.items.length + state.actions.length === 0) return;
  if (!shown) {
    const el = document.createElement('div');
    el.className = 'mo-site-block-row';
    el.setAttribute('role', 'group');
    el.innerHTML = '<div class="mo-site-block-row-inner mo-toolbar mo-is-floating mo-is-standard"></div>';
    el.addEventListener('mousedown', (e) => e.preventDefault());
    (row.host.querySelector<HTMLElement>(':scope > .mo-site-block-card') ?? row.host).prepend(el);
    row.host.classList.add('mo-site-block-has-row');
    shown = { host: row.host, el };
  }
  shown.item = state.level === 'item' ? state.item : undefined;
  shown.el.classList.toggle('mo-site-block-row-item', state.level === 'item' && !!state.selectBlock && toolsOf(state).length > 0);
  draw(shown.el, { items: toolsFor(state, row) }, state.name);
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
