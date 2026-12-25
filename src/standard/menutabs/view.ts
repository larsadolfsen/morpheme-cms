import type { Breakpoint } from '../../../lib/breakpoints.mjs';
import { inSection } from '../../../site/header.mjs';
import type { SiteMenus } from '../site';
import type { ViewOf } from '../view';

type MenuPage = { href: string; text: string; selected: boolean };
export type MenuTabsView = { menu: keyof SiteMenus; dropDownsFrom?: Breakpoint; tabs: (MenuPage & { pages: MenuPage[] })[] };

export const menuTabsViewOf = (props: Record<string, any>, menus: SiteMenus, path: string | undefined): MenuTabsView | null => {
  const menu: keyof SiteMenus = props.menu === 'mobile-menu' ? 'mobile-menu' : 'menu';
  const dropDownsFrom: Breakpoint | undefined = props.dropDownsFrom || undefined;
  const page = ({ label, href }: { label: string; href: string }) => ({ href, text: label, selected: href === path });
  const tabs = menus[menu].map((item) => ({
    ...page(item),
    selected: inSection(path, item.href) || !!item.children?.some((child) => child.href === path),
    pages: dropDownsFrom ? (item.children ?? []).map(page) : [],
  }));
  return tabs.length ? { menu, dropDownsFrom, tabs } : null;
};

export const viewOf: ViewOf<MenuTabsView> = (props, data) => menuTabsViewOf(props, data.site.menus, data.path);
