import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MATERIAL_ALL = 'virtual:material-symbols';
export const MATERIAL_SSR = 'virtual:material-symbols-ssr';

const PREFIX = '/node_modules/@material-symbols/svg-400/outlined/';

export function materialFiles(dir) {
  const base = dir instanceof URL ? dir : pathToFileURL(`${String(dir).replace(/[\/]+$/, '')}/`);
  const files = {};
  for (const name of readdirSync(base).sort()) if (name.endsWith('.svg')) files[PREFIX + name] = readFileSync(new URL(name, base), 'utf8');
  return files;
}

const outlined = () => new URL(`node_modules/@material-symbols/svg-400/outlined/`, pathToFileURL(`${process.cwd()}/`));

/** The text of Material Symbols' file for a name (`home`, `home-fill`), or null when it has none. @param {string} name */
export function materialSvg(name) {
  const file = new URL(`${name}.svg`, outlined());
  return /^[a-z0-9_]+(-fill)?$/.test(name) && existsSync(file) ? readFileSync(file, 'utf8') : null;
}

export function materialModule() {
  return `export default ${JSON.stringify(materialFiles(outlined()))};`;
}

export function materialSsrModule(ssr) {
  return ssr ? materialModule() : 'export default {};';
}

export const ICON_SHARDS = '_icons';

/** The icons by their file name without `.svg` (`home`, `home-fill`), grouped by the file name's first character, so a Worker fetches one
 * file of about 150 KiB from the static assets instead of one of the 7,874. @param {Record<string, string>} files as `materialFiles` returns them */
export function materialShards(files) {
  /** @type {Record<string, Record<string, string>>} */
  const shards = {};
  for (const [path, svg] of Object.entries(files)) {
    const name = path.slice(PREFIX.length, -'.svg'.length);
    (shards[name[0]] ??= {})[name] = svg;
  }
  return shards;
}

/** Writes one `<first character>.json` per shard into `<dir>/_icons/`. @param {string} dir the build's static folder */
export function writeMaterialShards(dir) {
  const target = join(dir, ICON_SHARDS);
  mkdirSync(target, { recursive: true });
  for (const [first, shard] of Object.entries(materialShards(materialFiles(outlined()))))
    writeFileSync(join(target, `${first}.json`), JSON.stringify(shard));
}
