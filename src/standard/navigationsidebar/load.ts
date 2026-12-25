import { standard } from '@site/standard';
import type { Load } from '../view';
import { navigationSidebarViewOf, type NavigationSidebarView } from './view';

export const load: Load<NavigationSidebarView> = async (props, { path }) => navigationSidebarViewOf(props, standard.menus, path);
