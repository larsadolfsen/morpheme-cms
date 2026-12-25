import type { SiteMenus } from '../site';
import type { ViewOf } from '../view';

export type NavigationEntry = { name: string; url: string; icon?: string; selected: boolean };

export type NavigationSidebarView = {
  name: 'menu' | 'mobile-menu';
  side: 'leading' | 'trailing';
  entries: NavigationEntry[];
};

export const navigationSidebarViewOf = (
  props: Record<string, any>,
  menus: SiteMenus,
  path: string | undefined,
): NavigationSidebarView | null => {
  const name = props.menu === 'mobile-menu' ? 'mobile-menu' : 'menu';
  const items: { name?: string; url?: string; icon?: string }[] = props.items?.length
    ? (props.items as Record<string, any>[]).map(({ title, href, icon }) => ({ name: title, url: href, icon }))
    : menus[name].map(({ label, href }) => ({ name: label, url: href }));
  const entries = items.flatMap(({ name, url, icon }) => (name && url ? [{ name, url, icon, selected: url === path }] : []));
  if (!entries.length) return null;
  return { name, side: props.side === 'Trailing' ? 'trailing' : 'leading', entries };
};

export const viewOf: ViewOf<NavigationSidebarView> = (props, data) => navigationSidebarViewOf(props, data.site.menus, data.path);
