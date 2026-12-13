import type { BlockData } from '../../blocks';
import type { ViewOf } from '../view';

export type TabItem = { label?: string; href?: string; icon?: string };
export type TabView = { href: string; text: string; icon?: string; selected: boolean };
export type TabsView = { tabs: TabView[] };

export const tabsOf = (items: TabItem[] | undefined, path: string | undefined, nameOf: (href: string) => string): TabsView => ({
  tabs: (items ?? []).map((tab) => {
    const href = tab.href || '/';
    return { href, text: tab.label?.trim() || nameOf(href), icon: tab.icon || undefined, selected: href === path };
  }),
});

export const viewOf: ViewOf<TabsView> = (props, data: BlockData) =>
  tabsOf(props.items, data.path, (href) => data.site.pages.find((p) => p.path === href)?.title || href);
