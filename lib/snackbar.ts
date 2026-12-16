import arrow from '@material-symbols/svg-400/outlined/arrow_forward.svg?raw';
import { announce } from './announce';

export type SnackbarLink = { text: string; href: string; onClick?: (e: MouseEvent) => void };
export type SnackbarMessage = {
  text: string;
  error?: boolean;
  links?: SnackbarLink[];
  ms?: number;
  element?: HTMLElement;
};

const SNACKBAR_MS = 5000;
const SNACKBAR_ERROR_MS = 8000;

let stack: HTMLDivElement | undefined;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const working = (text: string) => text.endsWith('…');

export function snackbar(next: SnackbarMessage | null) {
  stack ??= Object.assign(document.createElement('div'), { className: 'mo-snackbar__stack' });
  stack.popover = 'manual';
  if (!stack.isConnected) document.body.append(stack);
  for (const el of stack.querySelectorAll<HTMLElement>('.mo-snackbar')) {
    if (working(el.dataset.text!) || el.dataset.text === next?.text) el.remove();
  }
  if (next) show(stack, next);
  if (!stack.childElementCount) return stack.remove();
  if (stack.showPopover) {
    if (stack.matches(':popover-open')) stack.hidePopover();
    stack.showPopover();
  }
}

function show(stack: HTMLDivElement, { text, error, links = [], ms, element }: SnackbarMessage) {
  const el = element ?? document.createElement('p');
  el.dataset.text = text;
  if (!element) {
    el.className = 'mo-snackbar';
    el.append(text);
  }
  for (const live of [el, ...el.querySelectorAll<HTMLElement>('[role=status], [role=alert], [aria-live]')]) {
    live.removeAttribute('role');
    live.removeAttribute('aria-live');
  }
  announce(text, { urgent: error });
  for (const link of element ? [] : links) {
    const a = document.createElement('a');
    a.className = 'mo-snackbar__link';
    a.href = link.href;
    a.innerHTML = arrow.replace('<svg', '<svg width="14" height="14" fill="currentColor" aria-hidden="true"');
    a.prepend(link.text);
    if (link.onClick) a.addEventListener('click', link.onClick);
    el.append(' ', a);
  }
  stack.append(el);

  const remove = () => {
    clearTimeout(timer);
    el.remove();
    if (!stack.childElementCount) stack.remove();
  };
  const wait = working(text) ? 0 : (ms ?? (error ? SNACKBAR_ERROR_MS : SNACKBAR_MS));
  let timer = wait ? setTimeout(remove, wait) : undefined;
  const hold = () => clearTimeout(timer);
  const resume = () => {
    clearTimeout(timer);
    if (wait && el.isConnected && !el.matches(':hover, :focus-within')) timer = setTimeout(remove, wait / 2);
  };
  el.addEventListener('pointerenter', hold);
  el.addEventListener('pointerleave', resume);
  el.addEventListener('focusin', hold);
  el.addEventListener('focusout', resume);
  if (element) el.addEventListener('keydown', (e) => e.key === 'Escape' && remove());

  let start: { x: number; y: number; t: number; id: number } | null = null;
  let dx = 0;
  let dragging = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    dx = 0;
    dragging = false;
    hold();
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    dx = e.clientX - start.x;
    if (!dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
      el.getAnimations().forEach((a) => a.finish());
    }
    el.style.transform = `translateX(${dx}px)`;
    el.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / el.offsetWidth));
  });
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - start.t);
    start = null;
    resume();
    if (!dragging) return;
    const from = { transform: el.style.transform, opacity: el.style.opacity };
    const duration = reduce() ? 0 : 200;
    if (e.type === 'pointerup' && (Math.abs(dx) > el.offsetWidth / 3 || speed > 0.6)) {
      const to = { transform: `translateX(${Math.sign(dx) * (el.offsetWidth + 32)}px)`, opacity: 0 };
      el.animate([from, to], { duration, easing: 'ease-out', fill: 'forwards' }).finished.then(remove);
      return;
    }
    el.animate([from, { transform: 'none', opacity: 1 }], { duration, easing: 'ease-out' });
    el.style.transform = '';
    el.style.opacity = '';
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener(
    'click',
    (e) => {
      if (!dragging) return remove();
      e.preventDefault();
      e.stopImmediatePropagation();
      dragging = false;
    },
    true,
  );
}
