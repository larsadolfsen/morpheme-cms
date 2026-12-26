import { inSection, navItems } from '../../../site/header.mjs';
import type { NavItem } from '../../../site/header.mjs';
import type { SiteMenu } from '../site';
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
  name?: string;
  side: 'leading' | 'trailing';
  entries: NavigationEntry[];
};

export const menuOf = (props: Record<string, any>): string => props.menu || 'menu';

const entriesOf = (items: NavItem[], path: string | undefined, parent = ''): NavigationEntry[] =>
  items.map(({ name, url, icon, opensInNewTab, hasPart }, at) => {
    const id = `${parent}${at}`;
    const parts = entriesOf(hasPart ?? [], path, `${id}-`);
    return {
      id,
      name,
      url,
      icon,
      newTab: !!opensInNewTab,
      selected: !!url && url === path,
      within: (!!url && inSection(path, url)) || parts.some((part) => part.within),
      hasPart: parts,
    };
  });

export const navigationSidebarViewOf = (
  props: Record<string, any>,
  menu: SiteMenu,
  path: string | undefined,
): NavigationSidebarView | null => {
  const own = !!props.items?.length;
  const items = own
    ? navItems(
        (props.items as Record<string, any>[]).map(({ title, href, icon }) => ({ name: title, url: href, icon })),
        new Map(),
      )
    : menu.items;
  const entries = entriesOf(items, path);
  if (!entries.length) return null;
  return { name: own ? undefined : menu.name, side: props.side === 'Trailing' ? 'trailing' : 'leading', entries };
};

export const viewOf: ViewOf<NavigationSidebarView> = (props, data) =>
  navigationSidebarViewOf(props, data.site.menus[menuOf(props)] ?? { items: [] }, data.path);
