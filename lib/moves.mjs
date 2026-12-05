// How deep a route is in a list of pages or posts, and so which way a move between two routes goes (M3, Transition patterns, Forward and backward: "navigating between
// screens at consecutive levels of hierarchy"): the editor's list of Pages or Posts is one level, the page or post it opens the next. The rule is pure, so it is tested without a browser
// (lib/moves.test.mjs); src/transitions.ts (moveScreen) reads it. Exposes listLevelOf and moveDirection. No dependencies.

/**
 * Where a route is in a list's own hierarchy: level 1 is the list's screen (`list/<id>`, and a tab an app adds to it, `list/<id>/<tab>`); level 2 is an item of it (a file under the list's
 * folder, the Preview of one (`<file>/preview`) and a new one, `new/<id>`, `new/<id>/<kind>`). Any other route is in no list.
 * @param {string} route The editor's route (the hash without the `#`).
 * @param {{ id: string, folder: string }[]} lists The lists whose items open in the page and post editor.
 * @returns {{ list: string, level: 1 | 2 } | null}
 */
export function listLevelOf(route, lists) {
  const [first, id] = route.split('/');
  if ((first === 'list' || first === 'new') && id) {
    const list = lists.find((l) => l.id === id);
    if (list) {
      return { list: list.id, level: first === 'list' ? 1 : 2 };
    }
  }
  const owner = lists.find((l) => route.startsWith(`${l.folder}/`));
  return owner ? { list: owner.id, level: 2 } : null;
}

/**
 * Which way the move from one route to another goes, when it is between two consecutive levels of one list: `forward` (the list to one of its items), or `backward` (an item to its list,
 * the back arrow's way; or a step back in the browser's history, whatever the levels, as the site's Back is). Any other move (the same level, two lists, a route in no list) is null:
 * it has no direction, and is no Forward and backward move.
 * @param {string} from
 * @param {string} to
 * @param {{ id: string, folder: string }[]} lists
 * @param {boolean} [back] Whether the move is a step back in the browser's history (nav.ts `arrived`).
 * @returns {'forward' | 'backward' | null}
 */
export function moveDirection(from, to, lists, back = false) {
  const a = listLevelOf(from, lists);
  const b = listLevelOf(to, lists);
  if (!a || !b || a.list !== b.list) {
    return null;
  }
  if (back) {
    return 'backward';
  }
  if (b.level > a.level) {
    return 'forward';
  }
  return b.level < a.level ? 'backward' : null;
}
