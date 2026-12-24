import { blobId } from '../git.mjs';
import { idMaker } from './markdownImport.mjs';
import { PageFileError } from './pageFiles.mjs';

const VISITOR = { kind: 'visitor' };
const encoder = new TextEncoder();

const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const renamed = (roles = {}, rename) => Object.fromEntries(Object.entries(roles).map(([name, value]) => [rename(name), value]));

/** The fields a `ColorScheme` takes from a site's colors as `src/data/colors.json` has them. @param {Record<string, any>} colors */
export function schemeFields({ light, dark, dynamic = {} }) {
  const { source, harmony, variant, secondary, tertiary, kept, sourceLocked } = dynamic;
  return {
    ...(source ? { colorSource: source } : {}),
    ...(variant && variant !== 'tonalSpot' ? { variant } : {}),
    ...(harmony === 'custom' ? { harmony, secondary, tertiary } : {}),
    ...(kept ? { kept } : {}),
    ...(sourceLocked ? { sourceLocked } : {}),
    colors: { light: renamed(light, camel), dark: renamed(dark, camel) },
  };
}

/** The colors of a `ColorScheme` as `src/data/colors.json` has them, at standard contrast. @param {Record<string, any>} scheme */
export function colorsOfScheme({ colorSource, variant, harmony, secondary, tertiary, kept, sourceLocked, colors = {} }) {
  const dynamic = colorSource && {
    source: colorSource,
    ...(harmony === 'custom' ? { harmony, secondary, tertiary } : { variant: variant ?? 'tonalSpot' }),
    contrast: 'standard',
    ...(sourceLocked ? { sourceLocked } : {}),
    ...(kept ? { kept } : {}),
  };
  return { light: renamed(colors.light, kebab), dark: renamed(colors.dark, kebab), ...(dynamic ? { dynamic } : {}) };
}

const must = (answer) => {
  if (answer.ok) return answer.value;
  throw new PageFileError(answer.error.code === 'conflict' ? 'conflict' : 'failed', answer.error.message);
};

/**
 * The site's active `ColorScheme` in the database, as the colors file the editor reads and saves. As for a page, the file's `oid`
 * is git's id of its text. A save is published at once.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function colorFile(gateway, { writer = { kind: 'account', id: 'editor' } } = {}) {
  const load = async () => {
    const site = must(await gateway.get(writer, { id: 'site' }));
    const id = site?.activeColorScheme?.['@id'] ?? idMaker(new Set())('color-scheme');
    return { site, id, scheme: must(await gateway.get(writer, { id })) };
  };

  const textOf = (scheme) => `${JSON.stringify(colorsOfScheme(scheme), null, 2)}\n`;
  const oidOf = (scheme) => blobId(encoder.encode(textOf(scheme)));

  const fileOf = async ({ site, scheme }) => {
    if (!site?.activeColorScheme || !scheme) return null;
    return { text: textOf(scheme), oid: await oidOf(scheme), at: scheme.dateModified };
  };

  const write = async ({ site, id, scheme }, colors) => {
    const { colorSource, variant, harmony, secondary, tertiary, kept, sourceLocked, ...own } = scheme ?? {
      '@type': 'ColorScheme',
      '@id': id,
      name: 'Site colors',
    };
    const document = { ...own, ...schemeFields(colors), creativeWorkStatus: 'Published' };
    const changes = [{ document, openedAt: scheme?.dateModified ?? null }];
    if (!site.activeColorScheme) changes.push({ document: { ...site, activeColorScheme: { '@id': id } }, openedAt: site.dateModified });
    must(await gateway.save(writer, changes));
    must(await gateway.publish(writer, id));
    const live = must(await gateway.get(VISITOR, { id: 'site' }));
    if (live?.activeColorScheme?.['@id'] !== id) must(await gateway.publish(writer, 'site'));
  };

  return {
    /** `{ text, oid, at }`, or `null` while the database holds no colors. */
    async read() {
      return fileOf(await load());
    },

    /** Puts a site's colors in a database that never had them. A scheme that is there, changed or emptied, is left alone.
     * @param {Record<string, any>} colors */
    async fill(colors) {
      const found = await load();
      if (found.site.activeColorScheme || found.scheme) return;
      await write(found, colors).catch((error) => {
        if (error.code !== 'conflict') throw error;
      });
    },

    /** Saves the colors the editor sends. Throws a PageFileError.
     * @param {Record<string, any>} colors @param {string | null} oid the id of the file as the editor opened it */
    async save(colors, oid) {
      const found = await load();
      const here = await fileOf(found);
      if (here && here.oid !== oid && here.oid !== (await oidOf(schemeFields(colors))))
        throw new PageFileError('conflict', 'The colors changed.');
      await write(found, colors);
      return (await this.read()).oid;
    },
  };
}
