const SHOW_MS = 500;
const HIDE_MS = 1500;
const HOLD_MS = 500;
const SLOP = 10;
const EDGE = 8;
const GAP = 4;
const placedByCss =
  typeof CSS !== 'undefined' && CSS.supports('anchor-name: --a') && CSS.supports('anchor-scope: --a') && CSS.supports('position-area: top');

let ready = false;
let shown: HTMLElement | null = null;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let holdTimer: ReturnType<typeof setTimeout> | undefined;
let holding: HTMLElement | null = null;
let held: HTMLElement | null = null;
let touched = false;
let holdFrom = { x: 0, y: 0 };

const anchorOf = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>('[data-tooltip]') : null);
const tipOf = (anchor: HTMLElement) => anchor.querySelector<HTMLElement>(':scope > .mo-tooltip[popover]');
const within = (anchor: HTMLElement, node: EventTarget | null) => node instanceof Node && anchor.contains(node);

function placeTooltip(anchor: HTMLElement, tip: HTMLElement) {
  if (placedByCss) return;
  const at = anchor.getBoundingClientRect();
  const rich = tip.classList.contains('mo-is-rich');
  const room = { above: at.top - tip.offsetHeight - GAP >= EDGE, below: at.bottom + GAP + tip.offsetHeight <= innerHeight - EDGE };
  const belowFirst = rich || !!anchor.closest('.mo-top-app-bar');
  const below = belowFirst ? room.below || !room.above : !room.above && room.below;
  const left = rich ? at.left : at.left + at.width / 2 - tip.offsetWidth / 2;
  tip.style.top = `${below ? at.bottom + GAP : at.top - GAP - tip.offsetHeight}px`;
  tip.style.left = `${Math.max(EDGE, Math.min(left, innerWidth - tip.offsetWidth - EDGE))}px`;
}

function show(anchor: HTMLElement) {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  if (shown === anchor) return;
  hide();
  const tip = tipOf(anchor);
  if (!tip || tip.matches(':popover-open') || !anchor.isConnected) return;
  try {
    tip.showPopover();
  } catch {
    return;
  }
  shown = anchor;
  placeTooltip(anchor, tip);
}

function hide() {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  const anchor = shown;
  shown = null;
  if (!anchor) return;
  try {
    tipOf(anchor)?.hidePopover();
  } catch {}
}

function hideLater(anchor: HTMLElement) {
  clearTimeout(showTimer);
  if (shown !== anchor) return;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => !anchor.querySelector(':focus-visible') && hide(), HIDE_MS);
}

export default function tooltips() {
  if (ready || typeof document === 'undefined') return;
  ready = true;

  document.addEventListener('pointerover', (e) => {
    const anchor = anchorOf(e.target);
    if (!anchor || e.pointerType === 'touch' || within(anchor, e.relatedTarget)) return;
    clearTimeout(hideTimer);
    if (shown === anchor) return;
    clearTimeout(showTimer);
    if (shown && !shown.querySelector(':focus-visible')) show(anchor);
    else showTimer = setTimeout(() => show(anchor), SHOW_MS);
  });
  document.addEventListener('pointerout', (e) => {
    const anchor = anchorOf(e.target);
    if (!anchor || e.pointerType === 'touch' || within(anchor, e.relatedTarget)) return;
    hideLater(anchor);
  });
  document.addEventListener('focusin', (e) => {
    const anchor = anchorOf(e.target);
    if (anchor && !touched && (e.target as Element).matches(':focus-visible')) show(anchor);
  });
  document.addEventListener('focusout', (e) => {
    const anchor = anchorOf(e.target);
    if (anchor && shown === anchor && !within(anchor, e.relatedTarget) && !anchor.matches(':hover')) hide();
  });

  document.addEventListener('pointerdown', (e) => (touched = e.pointerType === 'touch'), true);
  document.addEventListener('keydown', () => (touched = false), true);
  document.addEventListener('pointerdown', (e) => {
    const anchor = anchorOf(e.target);
    if (anchor && e.pointerType === 'touch') {
      holding = anchor;
      holdFrom = { x: e.clientX, y: e.clientY };
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        held = anchor;
        show(anchor);
      }, HOLD_MS);
      return;
    }
    const tip = anchor && tipOf(anchor);
    if (!(tip && e.target instanceof Node && tip.contains(e.target))) hide();
  });
  document.addEventListener('pointermove', (e) => {
    if (holding && e.pointerType === 'touch' && Math.hypot(e.clientX - holdFrom.x, e.clientY - holdFrom.y) > SLOP) clearTimeout(holdTimer);
  });
  const release = () => {
    const anchor = holding;
    holding = null;
    clearTimeout(holdTimer);
    if (anchor && held === anchor && shown === anchor) {
      hideLater(anchor);
      setTimeout(() => held === anchor && (held = null), 400);
    } else held = null;
  };
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  document.addEventListener('contextmenu', (e) => holding && within(holding, e.target) && e.preventDefault());
  document.addEventListener(
    'click',
    (e) => {
      if (held && within(held, e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  document.addEventListener('keydown', (e) => {
    if (shown && (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && within(shown, e.target)))) hide();
  });
  document.addEventListener(
    'toggle',
    (e) => {
      if (shown && e.target === tipOf(shown) && (e as ToggleEvent).newState === 'closed') shown = null;
    },
    true,
  );
  document.addEventListener('scroll', () => !placedByCss && hide(), true);
}
