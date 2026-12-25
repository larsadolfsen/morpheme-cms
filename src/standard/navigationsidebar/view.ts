import type { NavItem } from '../../../site/header.mjs';
import type { ViewOf } from '../view';

export type NavigationEntry = { name: string; url: string; icon?: string; selected: boolean };

export type NavigationSidebarView = {
  menu: string;
  side: 'leading' | 'trailing';
  entries: NavigationEntry[];
};

export const menuOf = (props: Record<string, any>): string => props.menu || 'menu';

export const navigationSidebarViewOf = (
  props: Record<string, any>,
  menu: NavItem[],
  path: string | undefined,
): NavigationSidebarView | null => {
  const items: { name?: string; url?: string; icon?: string }[] = props.items?.length
    ? (props.items as Record<string, any>[]).map(({ title, href, icon }) => ({ name: title, url: href, icon }))
    : menu;
  const entries = items.flatMap(({ name, url, icon }) => (name && url ? [{ name, url, icon, selected: url === path }] : []));
  if (!entries.length) return null;
  return { menu: menuOf(props), side: props.side === 'Trailing' ? 'trailing' : 'leading', entries };
};

export const viewOf: ViewOf<NavigationSidebarView> = (props, data) =>
  navigationSidebarViewOf(props, data.site.menus[menuOf(props)] ?? [], data.path);
