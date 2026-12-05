// The editor's page transitions (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the editor's are here, the site's are theme/styles/transitions.css and
// theme/ui/transitions.ts, which this reuses; a screen never writes its own). A move is a same-document View Transition (Modern Web Guidance, `same-document-transitions`):
// the browser takes the old screen, `update` draws the new one (flushSync, so it exists when the new state is taken) and the CSS of the type animates the two, on the scheme's
// springs only (lib/motion.ts) and with a plain fade for reduced motion. Without View Transitions the screen changes at once.
// Three moves have one: between two destinations of the main menu (`top-level`, M3's Top level), and on a phone the list of Pages or Posts to one of its items (`forward`) and back
// (`backward`, M3's Forward and backward). Exposes moveOf and moveScreen. Uses menuPlace.ts (where a route is in the main menu), lib/menu.mjs (destinationOf) and lib/moves.mjs (the
// direction of a move between two levels of a list).
import { flushSync } from 'react-dom';
import { transitionDocument } from '@theme/ui/transitions';
import { destinationOf } from '../lib/menu.mjs';
import { moveDirection } from '../lib/moves.mjs';
import { menuPlaceOf, menuTreeOf } from './menuPlace';
import { collectionsFor } from './site';
import { atLeastNow } from './ui';
import type { RepoFile } from './github';

/** The kinds of move the editor makes with a view transition: the type each one gives the transition (theme/ui/transitions.ts), which theme/styles/transitions.css animates. */
export type Move = 'top-level' | 'forward' | 'backward';

/**
 * Whether the move from `from` to `to` is one between two destinations of the main menu (Home, a row of a section, the Settings cog; destinationOf, lib/menu.mjs). A move inside one
 * destination (a list to one of its items, a tab, a fold-out row's child) is not: a list's items are Forward and backward moves (moveDirection), and a screen no row of the
 * menu leads to has no pattern yet.
 */
export function betweenDestinations(from: string, to: string, files: RepoFile[] | null): boolean {
  const tree = menuTreeOf(files);
  const a = destinationOf(from, menuPlaceOf(from, tree, files));
  const b = destinationOf(to, menuPlaceOf(to, tree, files));
  return a !== null && b !== null && a !== b;
}

/**
 * Which transition the move from `from` to `to` has, or null for none. A move between two destinations of the main menu is Top level, whatever the window. Below 600 dp (a phone: from
 * 600 dp a page opens beside its list, a later step of the plan) a move inside a list of Pages or Posts between its screen and one of its items is Forward and backward (lib/moves.mjs):
 * `forward` to the item, `backward` to the list and for a step back in the history (`back`, nav.ts). Every other move (a tab, a field's page, one item to another) changes at once.
 */
export function moveOf(from: string, to: string, files: RepoFile[] | null, back = false): Move | null {
  if (betweenDestinations(from, to, files)) return 'top-level';
  if (atLeastNow('medium')) return null;
  const lists = collectionsFor(files ?? []).flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));
  return moveDirection(from, to, lists, back);
}

/**
 * Shows the screen of `to` through `update` (which sets the new route), with the transition `moveOf` says, else at once, as before. Top level is M3's ("The exiting screen quickly fades
 * out and then the entering screen fades in", no grouping and no persistent element); Forward and backward is M3's too ("A horizontal sliding motion", the old and the new screen grouped, as
 * Applying transitions asks: "Elements are grouped and move along a primary axis"). The CSS is the site's (theme/styles/transitions.css: Top level out on the fast effects spring, in on
 * the default effects spring after the fast one's duration; Forward and backward one slow spatial spring, a quick fade at its start, towards the inline end and mirrored for right-to-left
 * text; with reduced motion only the fade, on the fast spring). `update` is told the move, so the screen it draws can leave out its own rise (editor.css, `[data-move]`): the transition is
 * the whole motion, with no second slide or fade under it.
 */
export function moveScreen(from: string, to: string, files: RepoFile[] | null, back: boolean, update: (move: Move | null) => void): void {
  const move = moveOf(from, to, files, back);
  if (!move) return update(null);
  // A transition another one skipped ends in a rejection nobody waits for.
  transitionDocument(move, () => flushSync(() => update(move)))?.finished.catch(() => {});
}
