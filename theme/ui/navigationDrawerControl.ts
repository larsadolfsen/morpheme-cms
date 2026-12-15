import { drawerKeyTarget } from '@morphemecms/cms/lib/drawerKeys.mjs';

const itemSelector = '.mo-navigation-drawer__item, .mo-navigation-drawer__subitem';

const itemsOf = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(itemSelector)].filter(
    (item) => !item.hidden && !item.hasAttribute('disabled') && item.getClientRects().length > 0,
  );

export function handleDrawerKey(event: KeyboardEvent, root: HTMLElement) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const items = itemsOf(root);
  const target = drawerKeyTarget(event.key, items.indexOf(document.activeElement as HTMLElement), items.length);
  if (target === null) return;
  event.preventDefault();
  items[target]?.focus();
}

export function navigationDrawerKeys(root: HTMLElement): () => void {
  const onKeyDown = (event: KeyboardEvent) => handleDrawerKey(event, root);
  root.addEventListener('keydown', onKeyDown);
  return () => root.removeEventListener('keydown', onKeyDown);
}

export function focusNavigationDrawerItem(root: HTMLElement) {
  itemsOf(root)[0]?.focus();
}
