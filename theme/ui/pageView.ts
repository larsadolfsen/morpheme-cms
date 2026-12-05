// A page view (owner, 1 Dec 2026, docs/superpowers/plans/2026-12-01-carousel-show-all-page.md): a part of a page that takes the whole window as a page of its own,
// with no address of its own: the Carousel's Show all page. Shared behaviour, not a component. openPageView(root, opener, title) sets `data-view` on `root` (the theme's CSS
// draws it over the window), makes everything else on the page `inert` (each sibling along the path from `root` up to <body>), pushes one history entry with the address
// unchanged (`history.pushState({ moView: 'all' }, '')`) so the phone's and the browser's Back close it, and moves the focus to `title` (the bar's headline,
// tabindex="-1"). closePageView() goes `history.back()`, so the entry is not left behind. However it closes (the back arrow, Back), everything is put back
// and the focus returns to `opener`. A reload shows the normal page: a leftover entry is cleared when this file loads. Escape does nothing: it is a page, not a dialog.
// It opens and closes as Forward and backward (M3, Transition patterns: "A horizontal sliding motion indicates moving forward or backward between screens"): the page slides out
// and the view in from the inline end, Back reverses it (transitionDocument, theme/ui/transitions.ts; the slide and the reduced-motion fade are theme/styles/transitions.css's).
// The history entry and `current` change at once, the page's own change (what is inert, `data-view`, the focus) inside the transition.
import { transitionDocument } from './transitions.ts';

type Open = { root: HTMLElement; opener: HTMLElement | null; inerted: HTMLElement[] };

const STATE = 'moView';
let current: Open | null = null;

// A reload or a page restored from the cache with the view's entry still on top shows the normal page.
if (typeof history !== 'undefined' && history.state && (STATE in history.state || 'moLightbox' in history.state))
  history.replaceState(null, '');

function settle() {
  if (!current) return;
  const { root, opener, inerted } = current;
  current = null;
  transitionDocument('backward', () => {
    root.removeAttribute('data-view');
    for (const el of inerted) el.inert = false;
    opener?.focus();
  });
}

if (typeof window !== 'undefined')
  window.addEventListener('popstate', () => {
    if (current && !(history.state && STATE in history.state)) settle();
  });

/** Shows `root` as a page of its own, the focus on `title`. `opener` gets the focus back when it closes. */
export function openPageView(root: HTMLElement, opener: HTMLElement | null, title?: HTMLElement | null) {
  if (current) return;
  const inerted: HTMLElement[] = [];
  current = { root, opener, inerted };
  history.pushState({ [STATE]: 'all' }, '');
  transitionDocument('forward', () => {
    for (let node: HTMLElement = root; node !== document.body && node.parentElement; node = node.parentElement)
      for (const sibling of node.parentElement.children)
        if (sibling instanceof HTMLElement && sibling !== node && !sibling.inert) {
          sibling.inert = true;
          inerted.push(sibling);
        }
    root.setAttribute('data-view', '');
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
    root.scrollTop = 0;
  });
}

/** Closes the open page view (the back arrow): one step back in the history, which closes it. */
export function closePageView() {
  if (current) history.back();
}

/** Whether a page view is open, and the one it is. */
export const openView = () => current?.root ?? null;
