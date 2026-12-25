import { inSection } from '../../../site/header.mjs';
import type { NavItem } from '../../../site/header.mjs';
import type { ViewOf } from '../view';

export type NavigationEntry = {
  id: string;
  name: string;
  url?: string;
  icon?: string;
  newTab: boolean;
  selected: boolean;
  within: boolean;
  hasPart: NavigationEntry[];
};

export type NavigationSidebarView = {
  menu: string;
  side: 'leading' | 'trailing';
  entries: NavigationEntry[];
};

export const menuOf = (props: Record<string, any>): string => props.menu || 'menu';

const entriesOf = (items: NavItem[], path: string | undefined, parent = ''): NavigationEntry[] =>
  items
    .map(({ name, url, icon, opensInNewTab, hasPart }, at) => {
      const id = `${parent}${at}`;
      const parts = entriesOf(hasPart ?? [], path, `${id}-`);
      const selected = !!url && url === path;
      return {
        id,
        name,
        url,
        icon,
        newTab: !!opensInNewTab,
        selected,
        within: selected || (!!url && inSection(path, url)) || parts.some((part) => part.within),
        hasPart: parts,
      };
    })
    .filter((entry) => entry.name && (entry.url || entry.hasPart.length));

export const navigationSidebarViewOf = (
  props: Record<string, any>,
  menu: NavItem[],
  path: string | undefined,
): NavigationSidebarView | null => {
  const items: NavItem[] = props.items?.length
    ? (props.items as Record<string, any>[]).map(({ title, href, icon }) => ({ name: title, url: href || undefined, icon }))
    : menu;
  const entries = entriesOf(items, path);
  if (!entries.length) return null;
  return { menu: menuOf(props), side: props.side === 'Trailing' ? 'trailing' : 'leading', entries };
};

export const viewOf: ViewOf<NavigationSidebarView> = (props, data) =>
  navigationSidebarViewOf(props, data.site.menus[menuOf(props)] ?? [], data.path);
