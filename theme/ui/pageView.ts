import { transitionDocument } from './transitions.ts';

type Open = { root: HTMLElement; opener: HTMLElement | null; inerted: HTMLElement[] };

const STATE = 'moView';
let current: Open | null = null;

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

export function closePageView() {
  if (current) history.back();
}

export const openView = () => current?.root ?? null;
