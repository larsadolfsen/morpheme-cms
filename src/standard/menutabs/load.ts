import { standard } from '@site/standard';
import type { Load } from '../view';
import { menuOf, menuTabsViewOf, type MenuTabsView } from './view';

export const load: Load<MenuTabsView> = async (props, { path }) => menuTabsViewOf(props, await standard.menu(menuOf(props)), path);
