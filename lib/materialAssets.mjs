import { materialName, resolveIcon } from './materialIcon.mjs';
import { svgParts } from './svg.mjs';

const PREFIX = '/node_modules/@material-symbols/svg-400/outlined/';
const MISSING = /<svg\b[^>]*\sdata-icon-missing="([a-z0-9_-]+)"[^>]*>[\s\S]*?<\/svg>/g;
const NAME = /^[a-z0-9][a-z0-9_-]*$/;

/** @type {Map<string, Record<string, string>>} */
const shards = new Map();

const shardOf = async (assets, origin, first) => {
  const kept = shards.get(first);
  if (kept) return kept;
  try {
    const res = await assets.fetch(new Request(new URL(`/_icons/${first}.json`, origin)));
    if (!res.ok && res.status !== 404) return {};
    const shard = res.ok ? await res.json() : {};
    shards.set(first, shard);
    return shard;
  } catch {
    return {};
  }
};

/**
 * Fills `table` (the object `virtual:material-symbols-ssr` is: `/node_modules/@material-symbols/svg-400/outlined/<name>.svg` to the file's
 * text) with the icons these names need, from the build's `_icons/<first character>.json` in the static assets. A Worker holds none of
 * Material Symbols itself; a name that is not there stays missing, as it is for any unknown icon.
 * @param {{ fetch: (request: Request) => Promise<Response> }} assets @param {string} origin
 * @param {Iterable<string>} names the icon names, `-fill` included @param {Record<string, string>} table
 */
export async function loadIcons(assets, origin, names, table) {
  const wanted = [...new Set(names)].filter((name) => NAME.test(name) && !table[`${PREFIX}${name}.svg`]);
  await Promise.all(
    [...new Set(wanted.map((name) => name[0]))].map(async (first) => {
      const shard = await shardOf(assets, origin, first);
      for (const name of wanted) if (name[0] === first && shard[name]) table[`${PREFIX}${name}.svg`] = shard[name];
    }),
  );
}

const weightOf = (svg) => (/^<svg\b[^>]*\sdata-icon-weight="fill"/.test(svg) ? 'fill' : undefined);

/**
 * A drawn page with Material's file in place of each icon the Worker didn't have (`data-icon-missing`, src/icon.tsx).
 * @param {string} html @param {Parameters<typeof loadIcons>[0]} assets @param {string} origin
 */
export async function withIcons(html, assets, origin) {
  const names = [...html.matchAll(MISSING)].flatMap(([svg, name]) => {
    const key = materialName(name);
    return weightOf(svg) ? [`${key}-fill`, key] : [key];
  });
  if (!names.length) return html;
  /** @type {Record<string, string>} */
  const table = {};
  await loadIcons(assets, origin, names, table);
  const material = (key) => table[`${PREFIX}${key}.svg`];
  return html.replace(MISSING, (svg, name) => {
    const parts = svgParts(resolveIcon(name, weightOf(svg), { list: () => undefined, material }).file);
    if (!parts) return svg;
    return svg.replace('data-icon-missing=', 'data-icon-fallback=').replace(/>[\s\S]*$/, () => `>${parts.inner}</svg>`);
  });
}
