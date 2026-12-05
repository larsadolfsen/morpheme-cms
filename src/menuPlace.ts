// Where the owner is in the main menu: its tree and the open place (lib/menu.mjs menuTree and currentPlace), for the drawer and the rail (MainMenu.tsx) and for the
// move between its destinations (transitions.ts), so both read one answer. Exposes menuTreeOf and menuPlaceOf.
// Uses site.ts (groups, lists, partScreens, settings), Library.tsx (partOf) and menuChildren.ts (childrenOf).
import { config, header } from '@site/editor';
import { currentPlace, menuTree } from '../lib/menu.mjs';
import { STORE_ROUTE } from './store';
import { collectionOf } from './schema';
import { collectionsFor, groups, lists, partScreens, settings } from './site';
import { partOf } from './Library';
import { childrenOf } from './menuChildren';
import type { RepoFile } from './github';

/** The main menu's sections and their rows for the files the site has now (null: not loaded yet). */
export function menuTreeOf(files: RepoFile[] | null) {
  return menuTree(
    groups,
    (id: string) => partOf(id, files ?? []),
    (id: string) => childrenOf(id, files ?? []),
  );
}

/** The section, the row and the fold-out row the route is under, or the Settings cog (`settings`). A file being edited (a page, a post) is open under its list. */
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
