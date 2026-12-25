import { globalFile } from './globalFile.mjs';
import { idMaker } from './markdownImport.mjs';
import { must, WRITER } from './pageFiles.mjs';

const VISITOR = { kind: 'visitor' };
const DYNAMIC_FIELDS = ['colorSource', 'variant', 'harmony', 'secondary', 'tertiary', 'kept', 'sourceLocked'];

/** The `@id` of the color scheme a site's `colors.json` is. */
export const SCHEME_ID = idMaker(new Set())('color-scheme');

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

/** A `ColorScheme` as `src/data/colors.json`. @param {Record<string, any>} scheme */
export const colorFileText = (scheme) => `${JSON.stringify(colorsOfScheme(scheme), null, 2)}\n`;

/**
 * The site's active `ColorScheme` in the database, as `src/data/colors.json`.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function colorFile(gateway, { writer = WRITER } = {}) {
  const load = async () => {
    const site = must(await gateway.get(writer, { id: 'site' }));
    const id = site?.activeColorScheme?.['@id'] ?? SCHEME_ID;
    const scheme = must(await gateway.get(writer, { id }));
    const active = !!site?.activeColorScheme && !!scheme;
    return { site, id, scheme, text: active ? colorFileText(scheme) : null, at: scheme?.dateModified };
  };

  return globalFile({
    filled: async () => {
      const { site, scheme } = await load();
      return !!(site?.activeColorScheme || scheme);
    },

    load,

    prepare: async ({ site, id, scheme }, colors) => {
      const stored = scheme ?? { '@type': 'ColorScheme', '@id': id, name: 'Site colors' };
      const own = Object.fromEntries(Object.entries(stored).filter(([field]) => !DYNAMIC_FIELDS.includes(field)));
      const document = { ...own, ...schemeFields(colors), creativeWorkStatus: 'Published' };
      return {
        text: colorFileText(document),
        write: async () => {
          const changes = [{ document, openedAt: scheme?.dateModified ?? null }];
          if (!site.activeColorScheme)
            changes.push({ document: { ...site, activeColorScheme: { '@id': id } }, openedAt: site.dateModified });
          must(await gateway.save(writer, changes));
          must(await gateway.publish(writer, id));
          const live = must(await gateway.get(VISITOR, { id: 'site' }));
          if (live?.activeColorScheme?.['@id'] !== id) must(await gateway.publish(writer, 'site'));
        },
      };
    },
  });
}
