// The editor's menu as data: the two-level tree (menuTree) and which section/item/child is open for a route (currentPlace).
// A section that is a part with a list of its own (Business: the business's parts, `company`) has not that part as an item: each of its children is an item, after the others.
// currentPart (which item is open for a route) is exported only for its tests; currentPlace uses it as its last rule.
// The Settings ids (Appearance, Assistants, Block settings, Caching and builds, Components, Morpheme, Privacy) are not sections: the cog at the bottom of the drawer
// opens their screen (#settings), and currentPlace says the cog is open for every route under one of them.
// Pure, no browser; MainMenu.tsx draws the drawer from it. No dependencies.

// The sections that are a part whose children are the section's rows.
const HOISTED = ['company'];

/**
 * @param {{ id: string, title: string, href?: string, ids: string[] }[]} groups
 * @param {(id: string) => { label: string, href: string, count: number | null }} partOf
 * @param {(id: string) => { id: string, label: string, href: string }[]} childrenOf
 * @returns {{ id: string, label: string, href?: string, items: { id: string, label: string, href: string, count: number | null, children?: { id: string, label: string, href: string }[] }[] }[]}
 */
export function menuTree(groups, partOf, childrenOf) {
  return groups.map((group) => {
    const entry = { id: group.id, label: group.title };
    if (group.href !== undefined) {
      entry.href = group.href;
    }
    // The part the section is (#company) is not a row of it: its children are rows, after the other items.
    const own = HOISTED.includes(group.id) && group.ids.includes(group.id);
    const hoisted = own ? childrenOf(group.id) : [];
    const rows = own ? group.ids.filter((id) => id !== group.id) : group.ids;
    entry.items = rows.map((id) => {
      const item = { id, ...partOf(id) };
      const children = childrenOf(id);
      if (children.length > 0) {
        item.children = children;
      }
      return item;
    });
    for (const app of hoisted) {
      entry.items.push({ id: app.id, label: app.label, href: app.href, count: null });
    }
    return entry;
  });
}

const PARENTS = ['company', 'blocks', 'appearance', 'seo', 'apps', 'licenses', 'assistants', 'morpheme'];

// The screens of the two Settings rows that used to be under Developer keep their `developer/…` addresses.
const DEVELOPER = [
  ['developer/caching', 'caching'],
  ['developer/parts', 'components'],
];

const under = (path, prefix) => path === prefix || path.startsWith(prefix + '/');

/**
 * @param {string} route
 * @param {{ open?: string, lists: string[], header: string[], partScreens: string[], cookies: string, store: string, settings: string[] }} known
 * @returns {string}
 */
export function currentPart(route, known) {
  if (known.store && under(route, known.store)) {
    return 'appstore';
  }

  const part = known.open || route.replace(/^(list|new|deleted)\/([^/]+).*/, '$2');

  if (part === known.cookies) {
    // The cookie list is a list, but its place is under Privacy.
    return 'privacy';
  }

  if (known.lists.includes(part)) {
    return 'lists';
  }

  if (known.header.includes(part)) {
    return 'header';
  }

  const developer = DEVELOPER.find(([prefix]) => under(part, prefix));
  if (developer) {
    return developer[1];
  }

  const parent = PARENTS.find((id) => under(part, id));
  if (parent) {
    return parent;
  }

  return known.partScreens.find((id) => part.startsWith(id + '/')) ?? part;
}

/**
 * @param {string} route
 * @param {ReturnType<typeof menuTree>} tree
 * @param {Parameters<typeof currentPart>[1]} known
 * @returns {{ section: string | null, item?: string, child?: string, settings?: true }}
 */
export function currentPlace(route, tree, known) {
  if (route === '') {
    return { section: null };
  }

  // The Settings screen itself, matched exactly: "settings/appstore" is the app store, an item of Apps (below, rule 3/4).
  if (route === 'settings') {
    return { section: null, settings: true };
  }

  // Rule 2: the first child whose href path matches wins.
  for (const entry of tree) {
    for (const item of entry.items) {
      if (!item.children) continue;
      for (const child of item.children) {
        if (under(route, child.href.replace(/^#/, ''))) {
          return { section: entry.id, item: item.id, child: child.id };
        }
      }
    }
  }

  // Rule 3: among items whose href path matches, the one with the longest href wins.
  let best = null;
  let bestHrefLength = -1;
  for (const entry of tree) {
    for (const item of entry.items) {
      const path = item.href.replace(/^#/, '');
      if (path !== '' && under(route, path) && item.href.length > bestHrefLength) {
        best = { section: entry.id, item: item.id };
        bestHrefLength = item.href.length;
      }
    }
  }
  if (best) {
    return best;
  }

  // An installed app's own pages (apps/<id>) are reached from its role's page; no row of Apps is it.
  // Rule 4: fall back to currentPart and look up the item by id.
  const id = currentPart(route, known);
  // A route under a Settings id (the app store is already Apps: currentPart gives it 'appstore', not in settings): the cog is
  // open.
  if (known.settings.includes(id)) {
    return { section: null, settings: true };
  }
  for (const entry of tree) {
    for (const item of entry.items) {
      if (item.id === id) {
        return { section: entry.id, item: id };
      }
    }
  }

  // A screen that is a section itself (Apps, Business) and not one of its items: the section is open, no item.
  if (tree.some((entry) => entry.id === id)) {
    return { section: id };
  }

  // Rule 5: nothing matched.
  return { section: null };
}

/**
 * The destination of the main menu a route is under, as one string, or null when it is none of them (the account, the notifications and the other screens no row of the
 * menu or the rail leads to). The destinations are the ones the rail and the drawer mark: Home, each row of a section (Pages, Posts, Style), a section that is a screen
 * itself and the Settings cog. A fold-out row's children (the parts of Business, the two lists under Redirects) are the row's own: a move between them stays in the
 * destination. Two routes are a move between destinations (M3, Top level) when this gives two different strings, and neither is null.
 * @param {string} route
 * @param {{ section?: string | null, item?: string, settings?: boolean }} place currentPlace's answer for the route
 * @returns {string | null}
 */
export function destinationOf(route, place) {
  if (route === '') {
    return 'home';
  }
  if (place.settings) {
    return 'settings';
  }
  if (place.section && place.item) {
    return `${place.section}/${place.item}`;
  }
  return place.section ?? null;
}

/**
 * Where a part of the menu is: the title of its section, or `settingsTitle` for an id of the Settings screen.
 * @param {string} id
 * @param {{ id: string, title: string, ids: string[] }[]} groups
 * @param {string[]} settings
 * @param {string} settingsTitle
 * @returns {string | undefined}
 */
export function placeOf(id, groups, settings, settingsTitle) {
  return settings.includes(id) ? settingsTitle : groups.find((g) => g.ids.includes(id))?.title;
}

/**
 * Where a screen goes back to: the Settings screen for an id of it, else the start screen (the menu's sections are lists in
 * the drawer, not screens).
 * @param {string} id
 * @param {string[]} settings
 * @param {{ settingsTitle: string, siteName: string }} names
 * @returns {{ href: string, label: string }}
 */
export function backTarget(id, settings, names) {
  return settings.includes(id) ? { href: '#settings', label: names.settingsTitle } : { href: '#', label: names.siteName };
}
