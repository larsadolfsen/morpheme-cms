import { standard } from '@site/standard';
import type { Load } from '../view';
import { tabsOf, type TabItem } from './view';

export const load: Load<ReturnType<typeof tabsOf>> = async (props, { path }) => {
  const items = (props.items ?? []) as TabItem[];
  const names = new Map(await Promise.all(items.map(async (tab) => [tab.href || '/', await standard.pageName(tab.href || '/')] as const)));
  return tabsOf(items, path, (href) => names.get(href) ?? href);
};
