import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { cleanSvg } from '@morphemecms/cms/lib/svg.mjs';
import { ICON_PACK_FILE, ICON_PACK_LICENSE, STORE_PACKS_FOLDER, THEME_PACKS_FOLDER, isStorePack, themePackId } from './iconPacks.mjs';

const root = pathToFileURL(`${process.cwd()}/`);
const pkg = new URL('../', import.meta.url);

export const SYSTEM_PACKS_FOLDER = relative(process.cwd(), fileURLToPath(new URL('icons', pkg)));

export const packFolder = (id) => {
  if (isStorePack(id)) return `${STORE_PACKS_FOLDER}/${id}`;
  const [theme, pack] = id.split('/');
  return pack ? `src/themes/${theme}/${THEME_PACKS_FOLDER}/${pack}` : `${SYSTEM_PACKS_FOLDER}/${theme}`;
};
const has = (path) => existsSync(new URL(path, root));

export const isIconName = (name) => /^[a-z0-9_]+(-fill)?$/.test(name);

export function svgProblems(file, svg) {
  const clean = cleanSvg(svg);
  if (!clean || svg.match(/<svg\b/gi).length > 1 || !clean.viewBox)
    return [`${file}: an icon is one <svg> with a viewBox and nothing before or after it.`];
  if (clean.removed.length)
    return [
      `${file}: ${clean.removed.join(', ')} doesn't draw and isn't shown. An icon holds only drawing: no scripts, styles, event handlers (on…) or anything fetched from outside.`,
    ];
  return [];
}

const checkedElsewhere = (path) => path.endsWith(`/${THEME_PACKS_FOLDER}`) || /^src\/themes\/[^/]+\/icons$/.test(path);

/** What is wrong with the other SVG files of a site: its public folder and the folders of its themes and apps (icon packs and a theme's icons have their own checks). @param {URL} [base] */
export function svgFileProblems(base = root) {
  const problems = [];
  const walk = (dir) => {
    if (!existsSync(new URL(dir, base))) return;
    for (const entry of readdirSync(new URL(dir, base), { withFileTypes: true })) {
      const file = `${dir}${entry.name}`;
      if (entry.isDirectory()) {
        if (!checkedElsewhere(file) && entry.name !== 'node_modules') walk(`${file}/`);
      } else if (entry.name.endsWith('.svg')) {
        const clean = cleanSvg(readFileSync(new URL(file, base), 'utf8'), { style: true });
        if (!clean) problems.push(`${file}: an SVG file is one well-formed <svg> and nothing else.`);
        else if (clean.removed.length)
          problems.push(
            `${file}: ${clean.removed.join(', ')} doesn't draw. An SVG file holds only drawing: no scripts, event handlers (on…) or anything fetched from outside.`,
          );
      }
    }
  };
  for (const dir of ['public/', 'src/themes/', 'src/apps/']) walk(dir);
  return problems;
}

const folders = (dir) =>
  has(dir)
    ? readdirSync(new URL(dir, root), { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : [];

export function installedPacks() {
  const system = folders(`${SYSTEM_PACKS_FOLDER}/`).filter((p) => has(`${SYSTEM_PACKS_FOLDER}/${p}/${ICON_PACK_FILE}`));
  const themes = folders('src/themes/').flatMap((theme) =>
    folders(`src/themes/${theme}/${THEME_PACKS_FOLDER}/`)
      .filter((p) => has(`src/themes/${theme}/${THEME_PACKS_FOLDER}/${p}/${ICON_PACK_FILE}`))
      .map((p) => themePackId(theme, p)),
  );
  const store = folders(`${STORE_PACKS_FOLDER}/`).filter((p) => isStorePack(p) && has(`${STORE_PACKS_FOLDER}/${p}/${ICON_PACK_FILE}`));
  return [...system, ...store, ...themes];
}

export function packIcons(id) {
  const dir = `${packFolder(id)}/`;
  const icons = {};
  if (has(dir))
    for (const f of readdirSync(new URL(dir, root)))
      if (f.endsWith('.svg')) icons[f.slice(0, -'.svg'.length)] = readFileSync(new URL(dir + f, root), 'utf8');
  return icons;
}

const isText = (x) => typeof x === 'string' && x.trim() !== '';

export function packProblems(id) {
  const dir = packFolder(id);
  const problems = [];
  let manifest = {};
  try {
    manifest = JSON.parse(readFileSync(new URL(`${dir}/${ICON_PACK_FILE}`, root), 'utf8'));
  } catch (e) {
    return [`${dir}/${ICON_PACK_FILE}: ${e.message}`];
  }
  for (const key of ['name', 'author', 'license'])
    if (!isText(manifest[key]))
      problems.push(`${dir}/${ICON_PACK_FILE}: "${key}" is missing (the icon pack's name, who made it, and its license).`);
  if (!has(`${dir}/${ICON_PACK_LICENSE}`)) problems.push(`${dir}/${ICON_PACK_LICENSE} is missing: the icon pack's license.`);
  const licences = new Set([ICON_PACK_LICENSE]);
  if (manifest.includes !== undefined && !Array.isArray(manifest.includes))
    problems.push(`${dir}/${ICON_PACK_FILE}: "includes" is a list of the sets the pack has icons from besides its own.`);
  for (const x of Array.isArray(manifest.includes) ? manifest.includes : []) {
    const named = isText(x?.name) ? x.name : '?';
    if (!['name', 'author', 'license', 'licenseFile'].every((k) => isText(x?.[k])) || !Array.isArray(x.icons) || !x.icons.every(isText))
      problems.push(`${dir}/${ICON_PACK_FILE}: "includes" (${named}) must have "name", "author", "license", "licenseFile" and "icons".`);
    else if (!/^LICENSE-[a-z0-9-]+$/.test(x.licenseFile) || !has(`${dir}/${x.licenseFile}`))
      problems.push(
        `${dir}/${x.licenseFile ?? ICON_PACK_LICENSE}: the license for ${named} is missing (LICENSE-<set> in the pack's folder).`,
      );
    else licences.add(x.licenseFile);
    for (const name of Array.isArray(x?.icons) ? x.icons : [])
      if (!has(`${dir}/${name}.svg`))
        problems.push(`${dir}/${ICON_PACK_FILE}: "includes" (${named}) names ${name}, which the pack does not have.`);
  }
  const files = has(dir) ? readdirSync(new URL(`${dir}/`, root), { withFileTypes: true }) : [];
  for (const entry of files) {
    const file = `${dir}/${entry.name}`;
    if (entry.name === ICON_PACK_FILE || licences.has(entry.name)) continue;
    if (!entry.isFile() || !entry.name.endsWith('.svg')) {
      problems.push(`${file}: an icon pack has only ${ICON_PACK_FILE}, its licenses and icons (${dir}/<name>.svg).`);
      continue;
    }
    const name = entry.name.slice(0, -'.svg'.length);
    if (!isIconName(name))
      problems.push(
        `${file}: the site draws no icon named "${name}". An icon is named as in Material Symbols (e.g. location_on, play_arrow-fill).`,
      );
    problems.push(...svgProblems(file, readFileSync(new URL(file, root), 'utf8')));
  }
  return problems;
}
