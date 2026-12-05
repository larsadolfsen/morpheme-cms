// How deep a route is in one of the editor's hierarchies, and so which way a move between two routes goes (M3, Transition patterns, Forward and backward: "navigating between
// screens at consecutive levels of hierarchy"). There are two hierarchies: a list of pages or posts (its screen is level 1, an item of it level 2) and Settings (its screen is level 1, every
// screen under one of its rows level 2). The rule is pure, so it is tested without a browser (lib/moves.test.mjs); src/transitions.ts (moveScreen) reads it. Exposes levelOf and moveDirection.
// No dependencies.

/**
 * Where a route is in a list's own hierarchy: level 1 is the list's screen (`list/<id>`, and a tab an app adds to it, `list/<id>/<tab>`); level 2 is an item of it (a file under the list's
 * folder, the Preview of one (`<file>/preview`) and a new one, `new/<id>`, `new/<id>/<kind>`). Any other route is in no list.
 * @param {string} route The editor's route (the hash without the `#`).
 * @param {{ id: string, folder: string }[]} lists The lists whose items open in the page and post editor.
 * @returns {{ group: string, level: 1 | 2 } | null}
 */
function listLevelOf(route, lists) {
  const [first, id] = route.split('/');
  if ((first === 'list' || first === 'new') && id) {
    const list = lists.find((l) => l.id === id);
    if (list) {
      return { group: `list/${list.id}`, level: first === 'list' ? 1 : 2 };
    }
  }
  const owner = lists.find((l) => route.startsWith(`${l.folder}/`));
  return owner ? { group: `list/${owner.id}`, level: 2 } : null;
}

/**
 * Where a route is in Settings: level 1 is the Settings screen itself (`settings`), level 2 is any screen under one of its rows (Appearance and its themes, Block settings, Caching and
 * builds, Components, Morpheme, Privacy, Assistants). Any other route is not in Settings.
 * @param {string} route
 * @param {(route: string) => boolean} inSettings Whether the route is under a Settings row (the menu's place for it says the cog is open: src/menuPlace.ts).
 * @returns {{ group: string, level: 1 | 2 } | null}
 */
function settingsLevelOf(route, inSettings) {
  if (route === 'settings') {
    return { group: 'settings', level: 1 };
  }
  return inSettings(route) ? { group: 'settings', level: 2 } : null;
}

/**
 * Where a route is in the hierarchy it belongs to, or null when it is in none.
 * @param {string} route The editor's route (the hash without the `#`).
 * @param {{ lists: { id: string, folder: string }[], inSettings: (route: string) => boolean }} places The lists whose items open in the page and post editor, and what says a route is under a Settings row.
 * @returns {{ group: string, level: 1 | 2 } | null}
 */
export function levelOf(route, { lists, inSettings }) {
  return settingsLevelOf(route, inSettings) ?? listLevelOf(route, lists);
}

/**
 * Which way the move from one route to another goes, when it is between two consecutive levels of one hierarchy: `forward` (a list to one of its items, Settings to one of its screens),
 * or `backward` (an item to its list, a settings screen to Settings: the back arrow's way). A step back in the browser's history is `backward` whatever the levels, in every hierarchy (a list, Settings), as the site's Back
 * is: the back arrow goes through the history too. A move by a link or a row between two screens of one level (Appearance to its themes, one page to another) has no direction.
 * Any other move (the same level, two hierarchies, a route in none) is null: it has no direction, and is no Forward and backward move.
 * @param {string} from
 * @param {string} to
 * @param {{ lists: { id: string, folder: string }[], inSettings: (route: string) => boolean }} places
 * @param {boolean} [back] Whether the move is a step back in the browser's history (nav.ts `arrived`).
 * @returns {'forward' | 'backward' | null}
 */
export function moveDirection(from, to, places, back = false) {
  const a = levelOf(from, places);
  const b = levelOf(to, places);
  if (!a || !b || a.group !== b.group) {
    return null;
  }
  if (a.level === b.level) {
    return back ? 'backward' : null;
  }
  if (back) {
    return 'backward';
  }
  return b.level > a.level ? 'forward' : 'backward';
}
