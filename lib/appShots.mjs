// The screenshot keywords of an app (`AppShot.shows`): which image shows what, and the file each one is saved as.
// Exposes shotOf, shotFile (pure). Used by src/store.ts, which re-exports them.

/**
 * Whether an image shows something the app has (AppShot.shows): one of its blocks (`block:<type>`, `blocks`: their
 * types), a variant of its kind of a list (`kind:<list>:<n>`), one of its lists (`list:<id>`), its settings
 * (`settings`) or its own page (`page`).
 * @param {string} shows
 * @param {{ kinds?: Record<string, { variants?: unknown[] }>, lists?: { id: string }[], settings?: unknown, page?: unknown }} app
 * @param {string[]} blocks
 */
export function shotOf(shows, app, blocks) {
  const [what, key = '', n] = shows.split(':');
  if (what === 'block') return blocks.includes(key);
  if (what === 'kind') {
    const kind = app.kinds?.[key];
    return !!kind && /^\d+$/.test(n ?? '') && Number(n) < Math.max(1, kind.variants?.length ?? 0);
  }
  if (what === 'list') return !!app.lists?.some((l) => l.id === key);
  if (what === 'settings') return !!app.settings && !key;
  return what === 'page' && !!app.page && !key;
}

/** The file of an app's image in its screenshots/, by its place among them and what it shows: `<n>-block-<type>.jpg`. @param {number} i @param {string} shows */
export const shotFile = (i, shows) => `${i + 1}-${shows.replace(/:/g, '-')}.jpg`;
