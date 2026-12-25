import { drawerKeyTarget } from '@morphemecms/cms/lib/drawerKeys.mjs';

const itemSelector = '.mo-nav-rail__item, a.mo-list__item-container, .mo-list__item-expand-button';
const focusableSelector = `${itemSelector}, .mo-nav-rail__header button, .mo-nav-rail__headline[href]`;

const arrowKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End'];

export const NAVIGATION_RAIL_STORAGE = 'navigation-rail';

export const NAVIGATION_RAIL_RESTORE_SCRIPT = `try {
  for (const side of ['leading', 'trailing'])
    if (sessionStorage.getItem('${NAVIGATION_RAIL_STORAGE}-' + side) !== null)
      document.documentElement.setAttribute('data-navigation-rail-room-' + side, '');
} catch {}`;

const visible = (root: HTMLElement, selector: string) =>
  [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (el) => !el.hidden && !el.hasAttribute('disabled') && el.getClientRects().length > 0,
  );

export function focusFirstRailItem(root: HTMLElement) {
  visible(root, itemSelector)[0]?.focus();
}

/** Up, Down, Home and End move between the destinations. A modal rail also keeps Tab inside it. */
export function handleRailKey(event: KeyboardEvent, root: HTMLElement, modal = false) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Tab' && modal) {
    const stops = visible(root, focusableSelector);
    const [first, last] = [stops[0], stops.at(-1)];
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
    return;
  }
  if (event.shiftKey || !arrowKeys.includes(event.key)) return;
  const items = visible(root, itemSelector);
  const target = drawerKeyTarget(event.key, items.indexOf(document.activeElement as HTMLElement), items.length);
  if (target === null) return;
  event.preventDefault();
  items[target]?.focus();
}
