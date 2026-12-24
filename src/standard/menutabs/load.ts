import { standard } from '@site/standard';
import type { Load } from '../view';
import { menuTabsViewOf, type MenuTabsView } from './view';

export const load: Load<MenuTabsView> = async (props, { path }) => menuTabsViewOf(props, standard.menus, path);
