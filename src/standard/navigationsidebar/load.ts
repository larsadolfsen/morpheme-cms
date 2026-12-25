import { standard } from '@site/standard';
import type { Load } from '../view';
import { menuOf, navigationSidebarViewOf, type NavigationSidebarView } from './view';

export const load: Load<NavigationSidebarView> = async (props, { path, area }) => {
  const view = navigationSidebarViewOf(props, await standard.menu(menuOf(props)), path);
  return view && (area === 'leading' || area === 'trailing') ? { ...view, side: area } : view;
};
