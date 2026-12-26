import type { Breakpoint } from '../../../lib/breakpoints.mjs';
import { inSection } from '../../../site/header.mjs';
import type { NavItem } from '../../../site/header.mjs';
import type { SiteMenu } from '../site';
import type { ViewOf } from '../view';

type MenuPage = { href?: string; text: string; selected: boolean; newTab: boolean; pages: MenuPage[] };
export type MenuTabsView = { name?: string; dropDownsFrom?: Breakpoint; tabs: MenuPage[] };

const leads = ({ href, pages }: MenuPage) => href !== undefined || pages.length > 0;

export const menuOf = (props: Record<string, any>): string => props.menu || 'menu';

export const menuTabsViewOf = (props: Record<string, any>, { name, items }: SiteMenu, path: string | undefined): MenuTabsView | null => {
  const dropDownsFrom: Breakpoint | undefined = props.dropDownsFrom || undefined;
  const isOpen = ({ url }: NavItem) => !!url && url === path;
  const holdsOpen = (item: NavItem): boolean => isOpen(item) || !!item.hasPart?.some(holdsOpen);
  const page = (item: NavItem): MenuPage => ({
    href: item.url,
    text: item.name,
    selected: isOpen(item),
    newTab: !!item.opensInNewTab,
    pages: dropDownsFrom ? (item.hasPart ?? []).map(page).filter(leads) : [],
  });
  const tabs = items
    .map((item) => ({ ...page(item), selected: (!!item.url && inSection(path, item.url)) || holdsOpen(item) }))
    .filter(leads);
  return tabs.length ? { name, dropDownsFrom, tabs } : null;
};

export const viewOf: ViewOf<MenuTabsView> = (props, data) =>
  menuTabsViewOf(props, data.site.menus[menuOf(props)] ?? { items: [] }, data.path);
