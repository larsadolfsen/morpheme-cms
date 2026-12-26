import type { Breakpoint } from '../../../lib/breakpoints.mjs';
import { inSection } from '../../../site/header.mjs';
import type { NavItem } from '../../../site/header.mjs';
import type { SiteMenu } from '../site';
import type { ViewOf } from '../view';

type MenuPage = { href: string; text: string; selected: boolean; newTab: boolean };
export type MenuTabsView = { name?: string; dropDownsFrom?: Breakpoint; tabs: (MenuPage & { pages: MenuPage[] })[] };

export const menuOf = (props: Record<string, any>): string => props.menu || 'menu';

export const menuTabsViewOf = (props: Record<string, any>, { name, items }: SiteMenu, path: string | undefined): MenuTabsView | null => {
  const dropDownsFrom: Breakpoint | undefined = props.dropDownsFrom || undefined;
  const page = ({ name, url, opensInNewTab }: NavItem) => ({ href: url!, text: name, selected: url === path, newTab: !!opensInNewTab });
  const tabs = items
    .filter((item) => item.url)
    .map((item) => ({
      ...page(item),
      selected: inSection(path, item.url!) || !!item.hasPart?.some((child) => child.url === path),
      pages: dropDownsFrom ? (item.hasPart ?? []).filter((child) => child.url).map(page) : [],
    }));
  return tabs.length ? { name, dropDownsFrom, tabs } : null;
};

export const viewOf: ViewOf<MenuTabsView> = (props, data) =>
  menuTabsViewOf(props, data.site.menus[menuOf(props)] ?? { items: [] }, data.path);
