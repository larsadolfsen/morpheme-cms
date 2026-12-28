import { standard } from '@site/standard';
import { showsMenu } from '../../../site/header.mjs';
import type { Load } from '../view';
import { menuTabsOf, tabsOf, type TabItem, type TabsView } from './view';

export const load: Load<TabsView> = async (props, { path }) => {
  if (showsMenu(props)) return menuTabsOf(props, await standard.menu(props.menu), path);
  const items = (props.items ?? []) as TabItem[];
  const names = new Map(await Promise.all(items.map(async (tab) => [tab.href || '/', await standard.pageName(tab.href || '/')] as const)));
  return tabsOf(props, path, (href) => names.get(href) ?? href);
};
