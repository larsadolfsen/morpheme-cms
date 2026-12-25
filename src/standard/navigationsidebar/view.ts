import { inSection } from '../../../site/header.mjs';
import type { SiteMenus } from '../site';
import type { ViewOf } from '../view';

type MenuItem = { name: string; url?: string; icon?: string; opensInNewTab?: boolean; hasPart?: MenuItem[] };

export type NavigationEntry = Omit<MenuItem, 'hasPart'> & { id: string; selected: boolean; within: boolean; hasPart: NavigationEntry[] };

export type NavigationSidebarView = {
  name: 'menu' | 'mobile-menu';
  side: 'leading' | 'trailing';
  nesting: 'DrillDown' | 'FoldOut';
  opener: boolean;
  kept: boolean;
  entries: NavigationEntry[];
};

type NavItem = SiteMenus['menu'][number];

const fromNav = ({ label, href, children }: NavItem): MenuItem => ({ name: label, url: href, hasPart: children?.map(fromNav) });

const fromOwn = ({ title, href, icon }: Record<string, any>): MenuItem => ({ name: title, url: href || undefined, icon });

const entriesOf = (items: MenuItem[], path: string | undefined, parent: string): NavigationEntry[] =>
  items
    .filter((item) => item.name && (item.url || item.hasPart?.length))
    .map((item, at) => {
      const id = `${parent}${at}`;
      const hasPart = entriesOf(item.hasPart ?? [], path, `${id}.`);
      return {
        ...item,
        id,
        hasPart,
        selected: item.url === path,
        within: hasPart.some((part) => part.selected || part.within) || (!!item.url && item.url !== path && inSection(path, item.url)),
      };
    });

export const navigationSidebarViewOf = (
  props: Record<string, any>,
  menus: SiteMenus,
  path: string | undefined,
): NavigationSidebarView | null => {
  const name = props.menu === 'mobile-menu' ? 'mobile-menu' : 'menu';
  const items = props.items?.length ? (props.items as Record<string, any>[]).map(fromOwn) : menus[name].map(fromNav);
  const entries = entriesOf(items, path, '');
  if (!entries.length) return null;
  return {
    name,
    side: props.side === 'Trailing' ? 'trailing' : 'leading',
    nesting: props.nesting === 'FoldOut' ? 'FoldOut' : 'DrillDown',
    opener: props.opener !== false,
    kept: props.kept === true,
    entries,
  };
};

export const viewOf: ViewOf<NavigationSidebarView> = (props, data) => navigationSidebarViewOf(props, data.site.menus, data.path);
