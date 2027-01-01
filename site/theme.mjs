import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { svgHtml, svgParts } from '@morphemecms/cms/lib/svg.mjs';
import { replacedName } from '@morphemecms/cms/lib/materialIcon.mjs';
import { declarationProblems, ownerId } from '@morphemecms/cms/lib/licenses.mjs';
import { installedPacks, isIconName, packFolder, packProblems, svgProblems } from './icons.mjs';
import { MATERIAL_ALL, MATERIAL_SSR, materialModule, materialSsrModule, materialSvg } from './materialSymbols.mjs';
import {
  ICON_PACK_FILE,
  ICON_PACK_LICENSE,
  RETIRED_PACKS,
  SYSTEM_PACKS,
  isStorePack,
  THEME_PACKS_FOLDER,
  packInUse,
  packTheme,
  themePackId,
} from './iconPacks.mjs';
import { STATEMENT_FILE, statementProblems } from '@morphemecms/cms/lib/accessibility.mjs';
import { MOTION_SCHEMES } from '@morphemecms/cms/lib/motion-schemes.mjs';
import { templateProblems } from '@morphemecms/cms/lib/page-template.mjs';
import { strayStoreId } from '@morphemecms/cms/lib/storeEntries.mjs';
import { storeImportProblems } from './storeTheme.mjs';
import { coverageModule } from './themeCoverageFiles.mjs';
import { detectFacts } from '@morphemecms/cms/lib/siteFacts.mjs';
import { OPENS } from '@morphemecms/cms/src/standard/cardItems/logic.mjs';
import { reduceFacts } from '@morphemecms/cms/lib/siteSettings.mjs';

const ICONS_FILE = 'src/data/icons.json';

const root = pathToFileURL(`${process.cwd()}/`);
const pkg = new URL('../', import.meta.url);

export const STANDARD_THEME = 'saturn';

export const themeFolder = (theme) =>
  theme === STANDARD_THEME ? relative(process.cwd(), fileURLToPath(new URL('theme', pkg))) : `src/themes/${theme}`;

export const THEME_FILES = [
  'theme.json',
  'styles/global.css',
  'layouts/PageLayout.astro',
  'layouts/PostLayout.astro',
  ...['PostHeader.astro', 'PostAuthor.astro', 'PostMeta.tsx', 'ShareRow.astro', 'PostCard.tsx', 'RelatedPosts.astro'].map(
    (f) => `components/${f}`,
  ),
  ...['Home', 'Blog', 'Category', 'New', 'NotFound'].map((t) => `templates/${t}.astro`),
  'editor/previews.tsx',
  'editor/looks.mjs',
];

export const installedThemes = () => {
  const names = (existsSync(new URL('src/themes/', root)) ? readdirSync(new URL('src/themes/', root), { withFileTypes: true }) : [])
    .filter((e) => e.isDirectory() && existsSync(new URL(`src/themes/${e.name}/theme.json`, root)))
    .map((e) => e.name);
  const stray = names.find((name) => strayStoreId(name, 'theme'));
  if (stray)
    throw new Error(
      `src/themes/${stray}: the folder name looks like a store id but is not one. A store theme id is theme_ and 16 lowercase hex characters; rename the folder.`,
    );
  return [STANDARD_THEME, ...names];
};

export const OWN_FILES = ['theme.json', 'styles/global.css'];

const OLD_LOOK = ['Site.astro', 'draw.tsx'];

const STANDARD_IMPORT = /@import\s+['"]\.\/base\.css['"]/;
const FALLBACK_IMPORT = /@import\s+['"]@morphemecms\/cms\/theme\/styles\/global\.css['"]/;

export function importProblem(theme, css) {
  if (theme === STANDARD_THEME)
    return STANDARD_IMPORT.test(css) ? null : `${themeFolder(theme)}/styles/global.css: doesn't import ./base.css.`;
  return FALLBACK_IMPORT.test(css)
    ? null
    : `${themeFolder(theme)}/styles/global.css: doesn't import the standard theme, which is the theme's fallback: put @import '@morphemecms/cms/theme/styles/global.css' at the top.`;
}

const folders = (url) =>
  existsSync(url)
    ? readdirSync(url, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : [];
const has = (path) => existsSync(new URL(path, root));

const standardTypes = () => folders(new URL('src/standard/', pkg)).filter((t) => existsSync(new URL(`src/standard/${t}/index.tsx`, pkg)));

function iconProblems(theme) {
  const dir = `${themeFolder(theme)}/icons`;
  if (!has(dir)) return [];
  const listed = new Set(Object.values(manifestOf(theme).iconReplacements ?? {}));
  const problems = [];
  for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    const file = `${dir}/${entry.name}`;
    const name = entry.name.replace(/\.svg$/, '');
    if (!entry.isFile() || !entry.name.endsWith('.svg')) {
      problems.push(`${file}: a theme's icon is an SVG file, ${dir}/<name>.svg.`);
      continue;
    }
    const icon = `${theme}:${name.replace(/-fill$/, '')}`;
    if (!isIconName(name)) problems.push(`${file}: a theme's icon is named in lower case, digits and _ (e.g. pin, pin-fill).`);
    else if (!listed.has(icon))
      problems.push(
        `${file}: it replaces no icon. Name the icon it replaces in "iconReplacements" in theme.json, e.g. { "menu": "${icon}" }.`,
      );
    problems.push(...svgProblems(file, readFileSync(new URL(file, root), 'utf8')));
  }
  return problems;
}

const manifestOf = (theme) => JSON.parse(readFileSync(new URL(`${themeFolder(theme)}/theme.json`, root), 'utf8'));

const ownSvg = (name) => {
  const file = new URL(`src/editor/icons/${name}.svg`, pkg);
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
};

function replacementProblems(theme, replacements) {
  if (replacements === undefined) return [];
  const where = `${themeFolder(theme)}/theme.json`;
  if (!replacements || typeof replacements !== 'object' || Array.isArray(replacements))
    return [`${where}: "iconReplacements" names the icon drawn in place of another, e.g. { "menu": "apps" }.`];
  const named = (name) => typeof name === 'string' && isIconName(name) && !name.endsWith('-fill');
  return Object.entries(replacements).flatMap(([from, to]) => {
    const [name, other] = [from, to].map((icon) => JSON.stringify(icon));
    const problems = [];
    if (!named(from) || (materialSvg(from) === null && ownSvg(from) === undefined))
      problems.push(`${where}: "iconReplacements" names ${name}, which is not an icon (without -fill).`);
    const own = typeof to === 'string' && !to.endsWith('-fill') ? ownIconFile(to, theme) : undefined;
    if (own ? !has(own) : !named(to) || materialSvg(to) === null)
      problems.push(
        `${where}: "iconReplacements" draws ${other} in place of ${name}: ` +
          (own
            ? `there is no ${own}.`
            : `it takes an icon of Material Symbols, or one of the theme's own, like "${theme}:pin" (without -fill).`),
      );
    return problems;
  });
}

const ownPacks = (theme) =>
  folders(new URL(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}/`, root)).filter((p) =>
    has(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}/${p}/${ICON_PACK_FILE}`),
  );

export function chosenPack() {
  const file = new URL(ICONS_FILE, root);
  if (!existsSync(file)) return undefined;
  const { pack } = JSON.parse(readFileSync(file, 'utf8'));
  return pack ?? undefined;
}

export function iconPack(theme = activeTheme()) {
  const installed = installedPacks();
  const chosen = chosenPack();
  const id = packInUse({ chosen, theme, icons: manifestOf(theme).icons, standardIcons: manifestOf(STANDARD_THEME).icons, installed });
  if (!installed.includes(id))
    throw new Error(
      chosen === id
        ? `${ICONS_FILE}: the icon pack ${JSON.stringify(id)} isn't installed (${packFolder(id)}/${ICON_PACK_FILE}).`
        : `${themeFolder(theme)}/theme.json: "icons" is the icon pack ${JSON.stringify(id)}, which isn't installed.`,
    );
  return id;
}

export function iconPackLicenses() {
  const inUse = iconPack();
  return installedPacks().map((id) => {
    const dir = packFolder(id);
    const manifest = JSON.parse(readFileSync(new URL(`${dir}/${ICON_PACK_FILE}`, root), 'utf8'));
    const set = (x, file) => ({ name: x.name, version: x.version ?? null, author: x.author, license: x.license, file: `${dir}/${file}` });
    return {
      id,
      ...set(manifest, ICON_PACK_LICENSE),
      ...(packTheme(id) ? { theme: packTheme(id) } : {}),
      inUse: id === inUse,
      includes: (manifest.includes ?? []).map((x) => set(x, x.licenseFile)),
    };
  });
}

const packDir = (theme) => {
  const pack = iconPack(theme);
  return SYSTEM_PACKS.includes(pack) ? undefined : `${packFolder(pack)}/`;
};

/** The file of one of the theme's own icons, `<theme>:<name>`; undefined for any other name. @param {string} icon @param {string} theme */
const ownIconFile = (icon, theme) => {
  const name = icon.startsWith(`${theme}:`) ? icon.slice(theme.length + 1) : '';
  return isIconName(name) ? `${themeFolder(theme)}/icons/${name}.svg` : undefined;
};

/** The drawing of one of the theme's own icons; undefined without a file that draws. @param {string} icon @param {string} theme */
const ownDrawing = (icon, theme) => {
  const file = ownIconFile(icon, theme);
  const svg = file && has(file) ? readFileSync(new URL(file, root), 'utf8') : undefined;
  return svgParts(svg) ? svg : undefined;
};

/** The theme's `iconReplacements` that can be drawn. @param {string} theme @returns {Record<string, string>} */
const replacementsOf = (theme) =>
  Object.fromEntries(
    Object.entries(manifestOf(theme).iconReplacements ?? {}).filter(
      ([from, to]) => !replacementProblems(theme, { [from]: to }).length && (!ownIconFile(to, theme) || ownDrawing(to, theme)),
    ),
  );

const drawnName = (name, theme) => replacedName(name, replacementsOf(theme));

function iconFile(name, theme) {
  const own = ownDrawing(name, theme) ?? ownDrawing(name.replace(/-fill$/, ''), theme);
  if (own) return own;
  const dir = packDir(theme);
  return dir && has(`${dir}${name}.svg`) ? readFileSync(new URL(`${dir}${name}.svg`, root), 'utf8') : undefined;
}

function themeIcons(theme) {
  const icons = {};
  const dir = packDir(theme);
  for (const f of dir ? readdirSync(new URL(dir, root)) : [])
    if (f.endsWith('.svg')) icons[f.slice(0, -'.svg'.length)] = readFileSync(new URL(dir + f, root), 'utf8');
  for (const to of Object.values(replacementsOf(theme)))
    for (const name of [to, `${to}-fill`]) {
      const svg = ownDrawing(name, theme);
      if (svg) icons[name] = svg;
    }
  return icons;
}

export function themeIcon(name, theme = activeTheme()) {
  const drawn = drawnName(name, theme);
  return iconFile(drawn, theme) ?? (drawn === name ? null : materialSvg(drawn));
}

const MOTION_FILE = 'src/data/motion.json';

export function motionProblems() {
  const file = new URL(MOTION_FILE, root);
  if (!existsSync(file)) return [];
  try {
    const { scheme } = JSON.parse(readFileSync(file, 'utf8'));
    if (MOTION_SCHEMES.includes(scheme)) return [];
    return [`${MOTION_FILE}: the motion scheme ${JSON.stringify(scheme ?? null)} doesn't exist. Choose one under Appearance › Motion.`];
  } catch (e) {
    return [`${MOTION_FILE}: ${e.message}`];
  }
}

export function iconPackProblems() {
  const installed = installedPacks();
  const problems = installed.filter((id) => SYSTEM_PACKS.includes(id) || isStorePack(id)).flatMap((id) => packProblems(id));
  for (const id of SYSTEM_PACKS) if (!installed.includes(id)) problems.push(`${packFolder(id)}/${ICON_PACK_FILE} is missing.`);
  try {
    const chosen = chosenPack();
    if (
      chosen !== undefined &&
      (typeof chosen !== 'string' || !(installed.includes(chosen) || RETIRED_PACKS.includes(chosen) || isStorePack(chosen)))
    )
      problems.push(`${ICONS_FILE}: the icon pack ${JSON.stringify(chosen)} isn't installed. Choose another under Style › Icons.`);
  } catch (e) {
    problems.push(`${ICONS_FILE}: ${e.message}`);
  }
  return problems;
}

const MATERIAL_ALL_ID = `\0${MATERIAL_ALL}`;
const MATERIAL_SSR_ID = `\0${MATERIAL_SSR}`;

export const THEME_ICONS = 'virtual:theme-icons';
const ONE_ICON = 'virtual:icon/';
export const THEME_COVERAGE = 'virtual:theme-coverage';
export const SITE_FACTS = 'virtual:site-facts';
export const IMAGE_DATA = 'virtual:image-data';
export const VIDEO_DATA = 'virtual:video-data';
export const AUTOLINK_DATA = 'virtual:autolink-data';

/** The modules that read the site with Node or carry shiki and the module that answers the same way inside a bundle, by the file each is
 * in. A bundle takes the second wherever the first is imported; a `server` one only in the Worker, built or in the dev server, so the
 * pages made at build time keep the first. */
const ADAPTERS = [
  ['site/siteConfig.mjs', 'site/siteConfig.vite.mjs', false],
  ['site/checkIcon.mjs', 'site/checkIcon.vite.mjs', false],
  ['lib/inline.ts', 'lib/inline.vite.ts', true],
  ['site/imageData.mjs', 'site/imageData.vite.mjs', true],
  ['lib/videoFiles.mjs', 'lib/videoFiles.vite.mjs', true],
  ['site/autolinkData.mjs', 'site/autolinkData.vite.mjs', true],
  ['site/pageColors.ts', 'site/pageColors.vite.ts', true],
];
export const BUNDLE_ADAPTERS = Object.fromEntries(
  ADAPTERS.map(([node, bundle, server]) => [fileURLToPath(new URL(node, pkg)), { file: fileURLToPath(new URL(bundle, pkg)), server }]),
);
const stem = (path) =>
  path
    .split('/')
    .at(-1)
    ?.replace(/\.\w+$/, '');
const ADAPTED = new Set(Object.keys(BUNDLE_ADAPTERS).map(stem));

/** The module code of the theme's icons (`icons`, as themeIcons returns them): each one's `<svg>` text, in the text's colour (`fill="currentColor"`),
 * by its name. Only those that draw (svgParts).
 * @param {Record<string, string>} icons @param {Record<string, string>} [replacements] */
export function themeIconsModule(icons, replacements = {}) {
  const all = {};
  for (const name of Object.keys(icons).sort()) {
    const parts = svgParts(icons[name]);
    if (!parts) continue;
    const box = parts.viewBox ? ` viewBox="${parts.viewBox}"` : '';
    all[name] = `<svg xmlns="http://www.w3.org/2000/svg"${box} fill="currentColor">${parts.inner}</svg>`;
  }
  return `export const themeIcons = ${JSON.stringify(all)};\nexport const iconReplacements = ${JSON.stringify(replacements)};`;
}

function iconModule(name) {
  const drawn = drawnName(name, activeTheme());
  const file = [iconFile(drawn, activeTheme()), ownSvg(drawn)].find(svgParts);
  return file
    ? `export default ${JSON.stringify(svgHtml(file, 48))};`
    : `export { default } from '@material-symbols/svg-400/outlined/${drawn}.svg?raw';`;
}

function drawnBlockProblems(theme, standard) {
  const dir = `${themeFolder(theme)}/blocks`;
  if (!has(dir)) return [];
  const url = new URL(`${dir}/`, root);
  return readdirSync(url, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(fileURLToPath(url), join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .filter((path) => {
      const [type] = path.split('/');
      return !(standard.has(type) && path === `${type}/script.ts`);
    })
    .map(
      (path) =>
        `${dir}/${path}: a theme changes only the design, never how a block is drawn. Set design tokens in styles/global.css and remove the file.`,
    );
}

export function themeProblems(theme) {
  const needed = theme === STANDARD_THEME ? THEME_FILES : OWN_FILES;
  const problems = needed.filter((f) => !has(`${themeFolder(theme)}/${f}`)).map((f) => `${themeFolder(theme)}/${f} is missing.`);
  const standard = new Set(standardTypes());
  if (has(`${themeFolder(theme)}/${STATEMENT_FILE}`))
    try {
      problems.push(
        ...statementProblems(JSON.parse(readFileSync(new URL(`${themeFolder(theme)}/${STATEMENT_FILE}`, root), 'utf8'))).map(
          (p) => `${themeFolder(theme)}/${p}`,
        ),
      );
    } catch (e) {
      problems.push(`${themeFolder(theme)}/${STATEMENT_FILE}: ${e.message}`);
    }
  if (theme === STANDARD_THEME)
    for (const type of standard)
      if (!has(`${themeFolder(theme)}/blocks/${type}/View.tsx`)) problems.push(`${themeFolder(theme)}/blocks/${type}/View.tsx is missing.`);
  const css = `${themeFolder(theme)}/styles/global.css`;
  if (has(css)) {
    const problem = importProblem(theme, readFileSync(new URL(css, root), 'utf8'));
    if (problem !== null) problems.push(problem);
  }
  if (theme !== STANDARD_THEME) problems.push(...drawnBlockProblems(theme, standard));
  try {
    const manifest = JSON.parse(readFileSync(new URL(`${themeFolder(theme)}/theme.json`, root), 'utf8'));
    for (const key of ['name', 'version', 'author', 'icon'])
      if (typeof manifest[key] !== 'string' || !manifest[key]) problems.push(`${themeFolder(theme)}/theme.json: "${key}" is missing.`);
    const { description, highlights, releaseNotes } = manifest;
    const byLanguage = (x, ok) => x && typeof x === 'object' && !Array.isArray(x) && Object.values(x).length && Object.values(x).every(ok);
    if (description !== undefined && !byLanguage(description, (x) => typeof x === 'string' && x))
      problems.push(`${themeFolder(theme)}/theme.json: "description" must be the text in each language, e.g. { "da-DK": "…" }.`);
    if (
      highlights !== undefined &&
      !byLanguage(highlights, (x) => Array.isArray(x) && x.length && x.every((y) => typeof y === 'string' && y))
    )
      problems.push(`${themeFolder(theme)}/theme.json: "highlights" must be the points in each language, e.g. { "da-DK": ["…"] }.`);
    if (releaseNotes !== undefined && !byLanguage(releaseNotes, (x) => byLanguage(x, (y) => typeof y === 'string' && y)))
      problems.push(
        `${themeFolder(theme)}/theme.json: "releaseNotes" must be what is new in each version in each language, e.g. { "da-DK": { "1.1.0": "…" } }.`,
      );
    if ('store' in manifest && (manifest.store !== true || theme === STANDARD_THEME))
      problems.push(
        `${themeFolder(theme)}/theme.json: "store" can only be true (the theme is in the Appstore, npm run store:release), and the standard theme does not have it.`,
      );
    if (manifest.store === true) {
      const styles = `${themeFolder(theme)}/styles`;
      for (const f of has(styles) ? readdirSync(new URL(`${styles}/`, root), { recursive: true }) : [])
        if (String(f).endsWith('.css')) {
          const inTheme = `styles/${String(f).replaceAll('\\', '/')}`;
          for (const p of storeImportProblems(readFileSync(new URL(`${themeFolder(theme)}/${inTheme}`, root), 'utf8'), inTheme))
            problems.push(`${themeFolder(theme)}/${p}`);
        }
    }
    const own = ownPacks(theme);
    if (
      (manifest.icons !== undefined || theme === STANDARD_THEME) &&
      !(
        SYSTEM_PACKS.includes(manifest.icons) ||
        RETIRED_PACKS.includes(manifest.icons) ||
        (theme !== STANDARD_THEME && own.includes(manifest.icons))
      )
    )
      problems.push(
        `${themeFolder(theme)}/theme.json: "icons" is the icon pack the theme uses when none is chosen: ${[...SYSTEM_PACKS, ...own].map((p) => `"${p}"`).join(', ')}.`,
      );
    if (manifest.motion !== undefined && !MOTION_SCHEMES.includes(manifest.motion))
      problems.push(
        `${themeFolder(theme)}/theme.json: "motion" is the motion scheme the theme uses when none is chosen: ${MOTION_SCHEMES.map((s) => `"${s}"`).join(', ')}.`,
      );
    if (manifest.imageOpensIn !== undefined && !OPENS.includes(manifest.imageOpensIn))
      problems.push(
        `${themeFolder(theme)}/theme.json: "imageOpensIn" is how an image opens when the block doesn't say: ${OPENS.map((o) => `"${o}"`).join(', ')}.`,
      );
    problems.push(...replacementProblems(theme, manifest.iconReplacements), ...iconProblems(theme));
    for (const p of templateProblems(manifest.templates)) problems.push(`${themeFolder(theme)}/theme.json: ${p}`);
    problems.push(
      ...declarationProblems({
        license: manifest.license,
        thirdParty: manifest.thirdParty,
        folder: fileURLToPath(new URL(`${themeFolder(theme)}/`, root)),
        where: `${themeFolder(theme)}/theme.json`,
        what: `the theme ${manifest.name || theme}`,
        owner: ownerId('theme', theme),
        root: fileURLToPath(root),
      }),
    );
  } catch (e) {
    problems.push(`${themeFolder(theme)}/theme.json: ${e.message}`);
  }
  const packs = ownPacks(theme);
  for (const p of packs)
    if (SYSTEM_PACKS.includes(p))
      problems.push(
        `${themeFolder(theme)}/${THEME_PACKS_FOLDER}/${p}: an icon pack in a theme is not named like the system's (${SYSTEM_PACKS.join(', ')}).`,
      );
  if (theme === STANDARD_THEME && packs.length)
    problems.push(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}: the standard theme's icon packs are the system's, in the CMS's icons/.`);
  for (const entry of has(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}`)
    ? readdirSync(new URL(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}/`, root))
    : [])
    if (!packs.includes(entry))
      problems.push(`${themeFolder(theme)}/${THEME_PACKS_FOLDER}/${entry}: an icon pack is a folder with its ${ICON_PACK_FILE}.`);
  return [...problems, ...packs.flatMap((p) => packProblems(themePackId(theme, p)))];
}

const SITE_DIRS = [fileURLToPath(new URL('src/site/', root)), fileURLToPath(new URL('defaults/', pkg))].map((d) => d.replaceAll('\\', '/'));

export function siteFile(file) {
  for (const dir of SITE_DIRS)
    for (const ext of ['', '.ts', '.tsx', '.mjs', '.js'])
      if (statSync(dir + file + ext, { throwIfNoEntry: false })?.isFile()) return dir + file + ext;
  return null;
}

export function activeTheme() {
  const { theme } = JSON.parse(readFileSync(new URL('src/data/theme.json', root), 'utf8'));
  if (
    typeof theme !== 'string' ||
    !/^([a-z0-9-]+|theme_[0-9a-f]{16})$/.test(theme) ||
    !existsSync(new URL(`${themeFolder(theme)}/theme.json`, root))
  )
    throw new Error(`src/data/theme.json: the theme ${JSON.stringify(theme)} isn't installed (src/themes/<theme>/theme.json).`);
  return theme;
}

export const ssr = { noExternal: ['@material/material-color-utilities'] };

export const aliases = () => ({
  '@data': fileURLToPath(new URL('src/data', root)),
  '@saturn': fileURLToPath(new URL('theme', pkg)),
  '@icons': fileURLToPath(new URL('icons', pkg)),
});

export function themePlugin() {
  const themes = [activeTheme(), STANDARD_THEME].map((t) => fileURLToPath(new URL(`${themeFolder(t)}/`, root)).replaceAll('\\', '/'));
  const icons = themeIcons(activeTheme());
  const iconReplacements = replacementsOf(activeTheme());
  let building = false;
  const isWorker = (environment) => environment.name === 'ssr' && (building || environment.config.resolve.conditions.includes('workerd'));
  return {
    name: 'site-theme',
    enforce: 'pre',
    config: (_config, { command }) => void (building = command === 'build'),
    async resolveId(source, importer, options) {
      if (ADAPTED.has(stem(source))) {
        const found = await this.resolve(source, importer, { ...options, skipSelf: true });
        const adapter = found && BUNDLE_ADAPTERS[found.id.split('?')[0]];
        if (adapter && (!adapter.server || isWorker(this.environment))) return adapter.file;
      }
      if (source === THEME_ICONS) return '\0' + THEME_ICONS;
      if (source.startsWith(ONE_ICON)) return '\0' + source;
      if (source === THEME_COVERAGE) return '\0' + THEME_COVERAGE;
      if (source === SITE_FACTS) return '\0' + SITE_FACTS;
      if (source === IMAGE_DATA) return '\0' + IMAGE_DATA;
      if (source === VIDEO_DATA) return '\0' + VIDEO_DATA;
      if (source === AUTOLINK_DATA) return '\0' + AUTOLINK_DATA;
      if (source === MATERIAL_ALL) return MATERIAL_ALL_ID;
      if (source === MATERIAL_SSR) return MATERIAL_SSR_ID;
      if (source.startsWith('@site/')) return siteFile(source.slice('@site/'.length));
      if (!source.startsWith('@theme/')) return null;
      const file = source.slice('@theme/'.length);
      if (file.includes('*')) return themes[0] + file;
      for (const dir of file.startsWith('blocks/') ? themes.slice(1) : themes)
        for (const ext of ['', '.ts', '.tsx', '.mjs', '.js'])
          if (statSync(dir + file + ext, { throwIfNoEntry: false })?.isFile()) return dir + file + ext;
      return null;
    },
    async load(id, options) {
      if (id === MATERIAL_ALL_ID) return materialModule();
      if (id === MATERIAL_SSR_ID) return materialSsrModule(options?.ssr && !(building && this.environment.name === 'ssr'));
      if (id === '\0' + THEME_ICONS) return themeIconsModule(icons, iconReplacements);
      if (id.startsWith('\0' + ONE_ICON)) return iconModule(id.slice(ONE_ICON.length + 1));
      if (id === '\0' + THEME_COVERAGE) return coverageModule(activeTheme());
      if (id === '\0' + SITE_FACTS) return `export default ${JSON.stringify(reduceFacts(detectFacts(process.cwd())))};`;
      if (id === '\0' + IMAGE_DATA) {
        return `export default ${JSON.stringify((await import('./imageData.mjs')).readImageData())};`;
      }
      if (id === '\0' + VIDEO_DATA) {
        const data = (await import('../lib/videoFiles.mjs')).readVideoData();
        return `export default ${JSON.stringify({ ...data, play: themeIcon('play_arrow-fill') ?? data.play })};`;
      }
      if (id === '\0' + AUTOLINK_DATA) return `export default ${JSON.stringify((await import('./autolinkData.mjs')).readLinkData())};`;
      return null;
    },
  };
}

export function blockProblems() {
  const problems = [];
  for (const type of standardTypes())
    for (const f of ['view.ts', 'load.ts'])
      if (!existsSync(new URL(`src/standard/${type}/${f}`, pkg))) problems.push(`packages/editor/src/standard/${type}/${f} is missing.`);
  for (const app of folders(new URL('src/apps/', root)))
    for (const type of folders(new URL(`src/apps/${app}/blocks/`, root))) {
      const dir = `src/apps/${app}/blocks/${type}`;
      for (const f of ['index.tsx', 'viewOf.ts', 'load.ts', 'View.tsx']) if (!has(`${dir}/${f}`)) problems.push(`${dir}/${f} is missing.`);
      for (const f of OLD_LOOK)
        if (has(`${dir}/${f}`)) problems.push(`${dir}/${f}: the block is drawn by View.tsx, both on the site and in the editor.`);
    }
  return problems;
}
