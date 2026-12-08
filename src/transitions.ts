// The editor's page transitions (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the editor's are here, the site's are theme/styles/transitions.css and
// theme/ui/transitions.ts, which this reuses; a screen never writes its own). A move is a same-document View Transition (Modern Web Guidance, `same-document-transitions`):
// the browser takes the old screen, `update` draws the new one (flushSync, so it exists when the new state is taken) and the CSS of the type animates the two, on the scheme's
// springs only (lib/motion.ts) and with a plain fade for reduced motion. Without View Transitions the screen changes at once.
// Three moves have one: between two destinations of the main menu (`top-level`, M3's Top level), and on a phone the list of Pages or Posts to one of its items and Settings to one of
// its screens (`forward`) and back (`backward`, M3's Forward and backward). Exposes moveOf and moveScreen. Uses menuPlace.ts (where a route is in the main menu), lib/menu.mjs (destinationOf) and lib/moves.mjs (the
// direction of a move between two levels of a list or of Settings).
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
 * destination (a list to one of its items, Settings to one of its screens, a tab, a fold-out row's child) is not: those are Forward and backward moves (moveDirection), and a screen no row of the
 * menu leads to has no pattern yet.
 */
export function betweenDestinations(from: string, to: string, files: RepoFile[] | null, tree: ReturnType<typeof menuTreeOf>): boolean {
  const a = destinationOf(from, menuPlaceOf(from, tree, files));
  const b = destinationOf(to, menuPlaceOf(to, tree, files));
  return a !== null && b !== null && a !== b;
}

/**
 * Which transition the move from `from` to `to` has, or null for none. A move between two destinations of the main menu is Top level, whatever the window. Below 600 dp (a phone: from
 * 600 dp a page opens beside its list and a settings screen in a side sheet, later steps of the plan) a move between the two levels of a list of Pages or Posts (its screen and one of its
 * items) or of Settings (its screen and one of the screens under its rows) is Forward and backward (lib/moves.mjs): `forward` to the deeper one, `backward` to the other and for a step back
 * in the history (`back`, nav.ts). Every other move (a tab, a field's page, one item or settings screen to another) changes at once.
 */
export function moveOf(from: string, to: string, files: RepoFile[] | null, back = false): Move | null {
  const tree = menuTreeOf(files);
  if (betweenDestinations(from, to, files, tree)) return 'top-level';
  if (atLeastNow('medium')) return null;
  const lists = collectionsFor(files ?? []).flatMap((c) => (c.kind === 'markdown' ? [{ id: c.id, folder: c.folder }] : []));
  // Under a Settings row is where the menu says the cog is open (menuPlace.ts), the same answer as the cog's mark.
  const inSettings = (route: string) => !!menuPlaceOf(route, tree, files).settings;
  return moveDirection(from, to, { lists, inSettings }, back);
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

/** How long a tab's change may take to be drawn (a route that changes through the address, `tabArrived`) before the slide gives up and the tab changes at once. */
const TAB_WAIT = 300;
let arrive: (() => void) | null = null;

/**
 * M3's Lateral transition for the tabs of a screen (Transition patterns, Lateral: "tabs, carousels and image galleries"; Tabs): the content of the tab left and the content of the one chosen slide
 * together as one group, in the direction of the tab chosen: a tab after the open one (`values` is the tabs' order) brings its content in from the inline end, one before it from the inline start,
 * mirrored for right-to-left text, with no fade and no bounce (theme/styles/transitions.css: the types `tab-next` and `tab-previous`, the default spatial spring; with reduced motion a plain fade).
 * `change` opens the tab. A tab that opens through the address (the hash) is drawn later: the transition waits for the Screen that shows it (`tabArrived`), at most TAB_WAIT ms. The same tab, or a
 * browser without view transitions, changes at once.
 */
export function moveTab<T extends string>(values: T[], from: T, to: T, change: (to: T) => void): void {
  const a = values.indexOf(from);
  const b = values.indexOf(to);
  if (a < 0 || b < 0 || a === b) return change(to);
  const update = () =>
    new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        if (arrive === done) arrive = null;
        resolve();
      };
      const timer = setTimeout(done, TAB_WAIT);
      arrive = done;
      change(to);
    });
  transitionDocument(b > a ? 'tab-next' : 'tab-previous', update)?.finished.catch(() => {});
}

/** A Screen calls this once it has drawn the tab it is given (also on its first draw): the slide of moveTab then takes the new state. */
export function tabArrived(): void {
  arrive?.();
}
