// The messages at the bottom of the screen (snackbars), the same in the editor (notify in App.tsx) and on
// the site (a new version of a page, PageLayout.astro): in the middle, the newest lowest and the ones before
// it moved up. Their look and place are the theme's Snackbar (.mo-snackbar__stack and .mo-snackbar in
// theme/styles/ui/snackbar.css). The editor's are drawn here, a text and links; the site's are drawn by
// the theme's part (packages/editor/theme/ui/Snackbar.tsx, with its action and close button) and shown with
// the element the message carries (ui/snackbar.script.ts).
//
// A message goes away by itself after a few seconds (an error after a little longer; not while the
// mouse or a finger is on it or a link in it has focus), when it is tapped, or when it is swiped left
// or right: it follows the finger (or the mouse) sideways and fades; let go far enough (a third of its
// width) or fast enough, and it slides out to that side, else it slides back. Up and down still
// scroll the page. A swipe that started on a link does not also follow it.
// One about something going on ("Saving…") stays until the next message replaces it; snackbar(null) only
// takes that one away.
//
// A message comes and goes with an enter and an exit (the theme's, theme/styles/ui/snackbar.css: CSS only). It leaves the way
// every part of the page that goes away does: at once for the page (it takes no input, is inert and no longer announced) and off the
// screen when its exit has ended (leave). A message that another one replaces (the same text, or the one about something going on)
// goes at once, as Material 3 prints it: "a snackbar with updated information can immediately replace an outdated snackbar".
import arrow from '@material-symbols/svg-400/outlined/arrow_forward.svg?raw';
import { announce } from './announce';

export type SnackbarLink = { text: string; href: string; onClick?: (e: MouseEvent) => void };
export type SnackbarMessage = {
  text: string;
  error?: boolean;
  /** Links after the text, each with an arrow. */
  links?: SnackbarLink[];
  /** How long it stays, when longer than usual (e.g. with links to read). */
  ms?: number;
  /** The message as the site's theme draws it (its Snackbar part), shown in place of the text and links. */
  element?: HTMLElement;
};

const SNACKBAR_MS = 5000;
const SNACKBAR_ERROR_MS = 8000;

let stack: HTMLDivElement | undefined;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const working = (text: string) => text.endsWith('…');

/** Shows a message at the bottom (or with null takes away the one about something going on). */
export function snackbar(next: SnackbarMessage | null) {
  stack ??= Object.assign(document.createElement('div'), { className: 'mo-snackbar__stack' });
  // A popover, so it is in front of an open sheet or dialog too (they are in the top layer).
  stack.popover = 'manual';
  if (!stack.isConnected) document.body.append(stack);
  for (const el of stack.querySelectorAll<HTMLElement>('.mo-snackbar')) {
    if (!working(el.dataset.text!) && el.dataset.text !== next?.text) continue;
    // Replaced by the next message: gone at once. Taken away with null: it leaves.
    if (next) el.remove();
    else leave(stack, el);
  }
  if (!next) return stack.childElementCount ? undefined : stack.remove();
  show(stack, next);
  // Shown again for each message, so it comes in front of a sheet opened after the last one.
  if (stack.showPopover) {
    if (stack.matches(':popover-open')) stack.hidePopover();
    stack.showPopover();
  }
}

/** Takes a message away: for the page it is gone at once (it takes no input and is inert), and it leaves the screen when its exit (a CSS
 * transition on .mo-is-leaving, snackbar.css) has ended, at once when nothing moves (reduced motion with no fade, a stack not shown). */
function leave(stack: HTMLDivElement, el: HTMLElement) {
  if (el.classList.contains('mo-is-leaving')) return;
  el.classList.add('mo-is-leaving');
  el.inert = true;
  // getAnimations() brings the style up to date, so the exit is already running when it is asked.
  void Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
    el.remove();
    if (!stack.childElementCount) stack.remove();
  });
}

function show(stack: HTMLDivElement, { text, error, links = [], ms, element }: SnackbarMessage) {
  const el = element ?? document.createElement('p');
  el.dataset.text = text;
  if (!element) {
    el.className = 'mo-snackbar';
    el.append(text);
  }
  // The message is said by the editor's one announcer (lib/announce.ts), once, from a region that was in the page before; the element itself
  // has no live role (a region that comes into the page with its text is often not read, and it would be said twice).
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
    leave(stack, el);
  };
  // Goes by itself, but not while it is being read or swiped.
  const wait = working(text) ? 0 : (ms ?? (error ? SNACKBAR_ERROR_MS : SNACKBAR_MS));
  let timer = wait ? setTimeout(remove, wait) : undefined;
  const hold = () => clearTimeout(timer);
  const resume = () => {
    clearTimeout(timer);
    if (wait && el.isConnected && !el.classList.contains('mo-is-leaving') && !el.matches(':hover, :focus-within'))
      timer = setTimeout(remove, wait / 2);
  };
  el.addEventListener('pointerenter', hold);
  el.addEventListener('pointerleave', resume);
  el.addEventListener('focusin', hold);
  el.addEventListener('focusout', resume);
  // The theme's (with a close button): Escape closes it too, while it has focus.
  if (element) el.addEventListener('keydown', (e) => e.key === 'Escape' && remove());

  // Swipe.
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
      // It follows the finger at once: the enter and exit transition (snackbar.css) waits until the swipe is over.
      el.style.transition = 'none';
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
    // Back in its place; the enter and exit transition is on again when it is there, so the exit still moves.
    const back = () => (el.style.transition = '');
    el.animate([from, { transform: 'none', opacity: 1 }], { duration, easing: 'ease-out' }).finished.then(back, back);
    el.style.transform = '';
    el.style.opacity = '';
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  // With the mouse, a link would otherwise be dragged instead of the message.
  el.addEventListener('dragstart', (e) => e.preventDefault());
  // A tap takes it away (a tap on a link or an action also follows it, and on the close button only takes it
  // away); the click at the end of a swipe does nothing.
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
