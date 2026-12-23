import { config, header } from '@site/editor';
import { currentPlace, menuTree } from '../../../lib/menu.mjs';
import { STORE_ROUTE } from '../../store';
import { collectionOf } from '../../schema';
import { collectionsFor, groups, lists, partScreens, settings } from '../data/settings/site';
import { partOf } from '../screens/settings/parts';
import { childrenOf } from './menuChildren';
import type { RepoFile } from '../data/save/github';

export function menuTreeOf(files: RepoFile[] | null) {
  return menuTree(
    groups,
    (id: string) => partOf(id, files ?? []),
    (id: string) => childrenOf(id, files ?? []),
  );
}

export function menuPlaceOf(route: string, tree: ReturnType<typeof menuTreeOf>, files: RepoFile[] | null) {
  const collection = collectionOf(collectionsFor(files ?? []), route)?.collection;
  return currentPlace(route, tree, {
    open: collection?.id,
    lists,
    header,
    partScreens: partScreens.map((s) => s.id),
    cookies: config.lists.cookies,
    store: STORE_ROUTE,
    settings,
  });
}
