import type { Breakpoint } from '../../../lib/breakpoints.mjs';
import { inSection, showsMenu, type NavItem } from '../../../site/header.mjs';
import type { SiteMenu } from '../site';
import type { ViewOf } from '../view';
import { submenusOff } from './logic.mjs';

export type TabItem = { label?: string; href?: string; icon?: string };
export type TabView = { href?: string; text: string; icon?: string; selected: boolean; newTab: boolean; pages: TabView[] };
export type TabsView = { kind: 'primary' | 'secondary'; menu?: { name?: string; submenusOff: Breakpoint[] }; tabs: TabView[] };
type Props = Record<string, any>;

const kindOf = (props: Props) => (props.design === 'secondary' ? 'secondary' : 'primary');

const iconIn = (props: Props, icon?: string) => (props.showIcons === false ? undefined : icon || undefined);

const leads = ({ href, pages }: TabView) => href !== undefined || pages.length > 0;

export const tabsOf = (props: Props, path: string | undefined, nameOf: (href: string) => string): TabsView => ({
  kind: kindOf(props),
  tabs: ((props.items ?? []) as TabItem[]).map((tab) => {
    const href = tab.href || '/';
    return {
      href,
      text: tab.label?.trim() || nameOf(href),
      icon: iconIn(props, tab.icon),
      selected: href === path,
      newTab: false,
      pages: [],
    };
  }),
});

export const menuTabsOf = (props: Props, { name, items }: SiteMenu, path: string | undefined): TabsView | null => {
  const isOpen = ({ url }: NavItem) => !!url && url === path;
  const holdsOpen = (item: NavItem): boolean => isOpen(item) || !!item.hasPart?.some(holdsOpen);
  const page = (item: NavItem): TabView => ({
    href: item.url,
    text: item.name,
    icon: iconIn(props, item.icon),
    selected: isOpen(item),
    newTab: !!item.opensInNewTab,
    pages: props.dropDownsFrom ? (item.hasPart ?? []).map(page).filter(leads) : [],
  });
  const tabs = items
    .map((item) => ({ ...page(item), selected: (!!item.url && inSection(path, item.url)) || holdsOpen(item) }))
    .filter(leads);
  return tabs.length ? { kind: kindOf(props), menu: { name, submenusOff: submenusOff(props) }, tabs } : null;
};

export const viewOf: ViewOf<TabsView> = (props, { site, path }) =>
  showsMenu(props)
    ? menuTabsOf(props, site.menus[props.menu] ?? { items: [] }, path)
    : tabsOf(props, path, (href) => site.pages.find((p) => p.path === href)?.title || href);
