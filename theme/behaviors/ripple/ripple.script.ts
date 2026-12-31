const PARTS = [
  '.mo-button',
  '.mo-icon-button',
  '.mo-fab',
  '.mo-extended-fab',
  'a.mo-chip',
  'button.mo-chip',
  '.mo-chip > .mo-is-action',
  '.mo-chip__remove',
  '.mo-menu__item',
  '.mo-tabs__tab',
  '.mo-nav-bar__item',
  '.mo-nav-rail__item',
  '.mo-navigation-drawer__item',
  '.mo-navigation-drawer__subitem',
  '.mo-navigation-drawer__toggle',
  ':is(a, button, label, [role="button"]).mo-list__item-container',
  '.mo-list__item-with-control',
  ':is(a, button):is(.mo-elevated-card, .mo-filled-card, .mo-outlined-card)',
  'a.mo-card--plain',
  '.mo-date-picker__day',
  '.mo-date-picker__year',
  '.mo-date-picker__menu-item',
  '.mo-time-picker__period-button',
].join(', ');

const START = 0.2;
const SOFT_EDGE = 0.35;
const SOFT_EDGE_MIN = 75;
const PADDING = 10;
const MINIMUM_PRESS_MS = 225;
const TOUCH_DELAY_MS = 150;
const FADE_MS = 1000;

let started = false;

export default function ripples() {
  if (started) return;
  started = true;
  document.addEventListener('pointerdown', pointerDown, { capture: true, passive: true });
  document.addEventListener('click', keyboardClick, true);
}

function partAt(target: EventTarget | null) {
  const part = target instanceof Element ? target.closest<HTMLElement>(PARTS) : null;
  if (!part) return null;
  if (part.matches(':disabled, .mo-list__item-with-control:has(:disabled)')) return null;
  if (part.closest('[aria-disabled="true"], .mo-list__item-disabled, fieldset:disabled')) return null;
  return part;
}

function surfaceOf(part: HTMLElement) {
  if (part.matches('.mo-chip > .mo-is-action')) return part.parentElement ?? part;
  const indicator = part.querySelector<HTMLElement>(':scope > :is(.mo-nav-bar__indicator, .mo-nav-rail__indicator)');
  if (!indicator) return part;
  if (getComputedStyle(indicator).display !== 'contents') return indicator;
  return indicator.querySelector<HTMLElement>(':scope > :is(.mo-nav-bar__icon, .mo-nav-rail__icon)') ?? part;
}

function press(surface: HTMLElement, x?: number, y?: number) {
  const box = surface.getBoundingClientRect();
  const longer = Math.max(box.width, box.height);
  if (!longer) return () => {};
  const size = Math.max(Math.floor(longer * START), 1);
  const scale = (Math.hypot(box.width, box.height) + PADDING + Math.max(longer * SOFT_EDGE, SOFT_EDGE_MIN)) / size;
  const fromX = x === undefined ? box.width / 2 : x - box.left;
  const fromY = y === undefined ? box.height / 2 : y - box.top;

  let layer = surface.querySelector<HTMLElement>(':scope > .mo-ripple');
  if (!layer) {
    layer = document.createElement('span');
    layer.className = 'mo-ripple';
    layer.setAttribute('aria-hidden', 'true');
    surface.append(layer);
  }
  const wave = document.createElement('span');
  wave.className = 'mo-ripple__wave';
  wave.style.setProperty('--mo-comp-ripple-size', `${size}px`);
  wave.style.setProperty('--mo-comp-ripple-from', `${fromX - size / 2}px, ${fromY - size / 2}px`);
  wave.style.setProperty('--mo-comp-ripple-to', `${box.width / 2 - size / 2}px, ${box.height / 2 - size / 2}px`);
  wave.style.setProperty('--mo-comp-ripple-scale', `${scale}`);
  layer.append(wave);

  const pressed = performance.now();
  const shown = layer;
  return () => {
    setTimeout(() => letGo(wave, shown), Math.max(0, MINIMUM_PRESS_MS - (performance.now() - pressed)));
  };
}

function letGo(wave: HTMLElement, layer: HTMLElement) {
  const gone = () => {
    wave.remove();
    if (!layer.childElementCount) layer.remove();
  };
  wave.addEventListener('transitionend', gone, { once: true });
  setTimeout(gone, FADE_MS);
  wave.dataset.released = '';
}

function pointerDown(down: PointerEvent) {
  if (!down.isPrimary || down.button !== 0) return;
  const part = partAt(down.target);
  if (!part) return;
  const surface = surfaceOf(part);
  let release: (() => void) | undefined;
  const start = () => {
    release ??= press(surface, down.clientX, down.clientY);
  };
  const touch = down.pointerType === 'touch';
  const timer = touch ? setTimeout(start, TOUCH_DELAY_MS) : undefined;
  if (!touch) start();

  const end = (e: Event) => {
    if (e instanceof PointerEvent && e.pointerId !== down.pointerId) return;
    clearTimeout(timer);
    removeEventListener('pointerup', end, true);
    removeEventListener('pointercancel', end, true);
    removeEventListener('contextmenu', end, true);
    part.removeEventListener('pointerleave', end);
    if (e.type === 'pointerup') start();
    release?.();
  };
  addEventListener('pointerup', end, true);
  addEventListener('pointercancel', end, true);
  addEventListener('contextmenu', end, true);
  if (!touch) part.addEventListener('pointerleave', end);
}

function keyboardClick(e: MouseEvent) {
  if (e.detail !== 0) return;
  const part = partAt(e.target);
  if (!part?.matches(':focus-visible, :has(:focus-visible)')) return;
  press(surfaceOf(part))();
}
