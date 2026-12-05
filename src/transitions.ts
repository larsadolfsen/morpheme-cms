// The editor's page transitions (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the editor's are here, the site's are theme/styles/transitions.css and
// theme/ui/transitions.ts, which this reuses; a screen never writes its own). A move is a same-document View Transition (Modern Web Guidance, `same-document-transitions`):
// the browser takes the old screen, `update` draws the new one (flushSync, so it exists when the new state is taken) and the CSS of the type animates the two, on the scheme's
// springs only (lib/motion.ts) and with a plain fade for reduced motion. Without View Transitions the screen changes at once.
// Exposes moveScreen. Uses menuPlace.ts (where a route is in the main menu) and lib/menu.mjs (destinationOf).
import { flushSync } from 'react-dom';
import { transitionDocument } from '@theme/ui/transitions';
import { destinationOf } from '../lib/menu.mjs';
import { menuPlaceOf, menuTreeOf } from './menuPlace';
import type { RepoFile } from './github';

/**
 * Whether the move from `from` to `to` is one between two destinations of the main menu (Home, a row of a section, the Settings cog; destinationOf, lib/menu.mjs). A move inside one
 * destination (a list to one of its items, a tab, a fold-out row's child) is not: it is a Forward and backward move (the next step of the plan), and a screen no row of the
 * menu leads to has no pattern yet.
 */
export function betweenDestinations(from: string, to: string, files: RepoFile[] | null): boolean {
  const tree = menuTreeOf(files);
  const a = destinationOf(from, menuPlaceOf(from, tree, files));
  const b = destinationOf(to, menuPlaceOf(to, tree, files));
  return a !== null && b !== null && a !== b;
}

/**
 * Shows the screen of `to` through `update` (which sets the new route): between two destinations of the main menu as M3's Top level transition ("The exiting screen quickly fades
 * out and then the entering screen fades in", no grouping and no persistent element), else at once, as before. The CSS is the site's (theme/styles/transitions.css: out on the
 * fast effects spring, in on the default effects spring after the fast one's duration; with reduced motion both on the fast one). `update` is told whether the move is a Top level
 * one, so the screen it draws can leave out its own rise (editor.css, `[data-move='top-level']`): the fade is the whole motion, with no slide.
 */
export function moveScreen(from: string, to: string, files: RepoFile[] | null, update: (topLevel: boolean) => void): void {
  if (!betweenDestinations(from, to, files)) return update(false);
  // A transition another one skipped ends in a rejection nobody waits for.
  transitionDocument('top-level', () => flushSync(() => update(true)))?.finished.catch(() => {});
}
