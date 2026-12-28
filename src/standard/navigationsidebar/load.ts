import { standard } from '@site/standard';
import type { Load } from '../view';
import { navigationSidebarViewOf, type NavigationSidebarView } from './view';

export const load: Load<NavigationSidebarView> = async (props, { path, area }) => {
  const view = navigationSidebarViewOf(props, props.menu ? await standard.menu(props.menu) : { items: [] }, path);
  return view && (area === 'leading' || area === 'trailing') ? { ...view, side: area } : view;
};
