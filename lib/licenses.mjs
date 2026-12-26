import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appIds, installedApps } from './apps.mjs';

const posix = (path) => path.split(sep).join('/');
const read = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim();

export const LICENSE_KINDS = ['font', 'icons', 'library', 'image'];

export const UNLICENSED = 'UNLICENSED';

export const OWN_LICENSE_FILE = 'LICENSE';

export const packageName = (specifier) => {
  const parts = specifier.split(/[?#]/)[0].split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
};

export function packageDirOf(file) {
  let path;
  try {
    path = posix(realpathSync(file));
  } catch {
    path = posix(file);
  }
  return path.match(/^(.*\/node_modules\/(?:@[^/]+\/[^/]+|[^/@][^/]*))(?:\/|$)/)?.[1] ?? null;
}

export function packageDir(name, from) {
  for (let dir = from; ; dir = dirname(dir)) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) return realpathSync(candidate);
    if (dirname(dir) === dir) return null;
  }
}

function holderIn(text) {
  const line = text?.match(/^[ \t]*(?:portions[ \t]+)?copyright\b[ \t]*(.*)$/im)?.[1];
  const holder = line
    ?.replace(/\(c\)|©/gi, ' ')
    .replace(/\b\d{4}\b(?:\s*[-–,]\s*(?:\d{4}\b|present\b))*/gi, ' ')
    .replace(/^\s*(?:by\s+)?/i, '')
    .replace(/[<(].*$/, '')
    .replace(/\s*all rights reserved\.?/i, '')
    .replace(/[.,;:\s]+$/, '')
    .trim();
  return holder || null;
}

const personName = (p) => (typeof p === 'string' ? p.replace(/\s*[<(].*$/, '').trim() : p?.name?.trim()) || null;

function repositoryOwner(pkg) {
  const url = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url;
  return url?.match(/^(?:github:)?([\w.-]+)\/[\w.-]+$/)?.[1] ?? url?.match(/github\.com[/:]([\w.-]+)\//)?.[1] ?? null;
}

const authorOf = (pkg, text) =>
  personName(pkg.author) ?? personName(pkg.contributors?.[0]) ?? holderIn(text) ?? personName(pkg.maintainers?.[0]) ?? repositoryOwner(pkg);

const licenseOf = (pkg) =>
  typeof pkg.license === 'string'
    ? pkg.license
    : (pkg.license?.type ??
      (Array.isArray(pkg.licenses) && pkg.licenses.length ? pkg.licenses.map((l) => l.type ?? l).join(' OR ') : null));

const LICENSE_FILE = /^(licen[cs]e|copying|copyright|notice|ofl)([-_.][\w.-]*)?$/i;
const CODE = /\.(m?[jt]sx?|cjs|astro|css|json|map)$/;

function licenseFileText(dir) {
  const texts = readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && LICENSE_FILE.test(e.name) && !CODE.test(e.name))
    .map((e) => e.name)
    .sort()
    .map((f) => read(join(dir, f)))
    .filter(Boolean);
  return texts.length ? texts.join('\n\n') : null;
}

export function standardText(license, holder) {
  for (const alternative of (license ?? '').split(' OR ')) {
    const text = oneStandardText(alternative, holder);
    if (text) return text;
  }
  return null;
}

function oneStandardText(license, holder) {
  if (!/^[\w.+-]+$/.test(license)) return null;
  const file = fileURLToPath(new URL(`./license-texts/${license}.txt`, import.meta.url));
  if (!existsSync(file)) return null;
  const text = read(file);
  if (text.includes('{{copyright}}') && !holder) return null;
  return text.replace('{{copyright}}', holder ?? '');
}

export function packageInfo(dir) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const own = licenseFileText(dir);
  const author = authorOf(pkg, own);
  const license = licenseOf(pkg);
  const text = own ?? standardText(license, author);
  return { name: pkg.name, version: pkg.version ?? null, author, license, text, ...(own || !text ? {} : { standard: true }) };
}

export function workProblems(work, at) {
  const problems = [];
  if (!work.license) problems.push(`${at}: ${work.name} does not say which licence it has (license in its package.json).`);
  else if (!work.text)
    problems.push(
      `${at}: ${work.name} has no licence text (a LICENSE file), and the editor has no standard text for ${work.license} (packages/editor/lib/license-texts/${work.license}.txt).`,
    );
  if (!work.author) problems.push(`${at}: ${work.name} does not say anywhere who made it.`);
  return problems;
}

/** An icon set's licence as the site gives it: its name, version, who made it, its licence's name (SPDX) and the file
 * with its text (from the site's folder, or absolute).
 * @typedef {{ name: string, version?: string | null, author: string, license: string, file: string }} IconSetLicense */

/** An icon pack as the site gives it (licensesIntegration's `iconPacks`, from each pack's manifest): its id (a system
 * pack's folder in packages/editor/icons/, a theme's `<theme>/<pack>`), its own licence, the theme it came with (none for the
 * system's own), and the sets it takes icons from besides its own (`includes`: Material Design Icons' logos), each with
 * its licence; and whether the site and the editor draw with it (`inUse`).
 * @typedef {IconSetLicense & { id: string, theme?: string, inUse?: boolean, includes?: IconSetLicense[] }} IconPack */

const inRoot = (root, file) => (isAbsolute(file) ? file : join(root, file));

/** The works an icon pack is (as "Licenses" shows them): the pack itself (its id `icons/<pack id>`), and each set it
 * takes icons from besides its own (`icons/<the set's name>`, once for all the packs that take from it, `via` them).
 * @param {IconPack} pack @param {string} root */
export function iconPackWorks(pack, root) {
  const work = (set, id, via) => ({
    id,
    name: set.name,
    version: set.version ?? null,
    author: set.author,
    license: set.license,
    kind: 'icons',
    text: set.file && existsSync(inRoot(root, set.file)) ? read(inRoot(root, set.file)) : null,
    where: [],
    ...(via ? { via: [via] } : {}),
  });
  return [work(pack, `icons/${pack.id}`), ...(pack.includes ?? []).map((set) => work(set, `icons/${slug(set.name)}`, pack.name))];
}

const requiredPeers = (pkg) => Object.keys(pkg.peerDependencies ?? {}).filter((name) => !pkg.peerDependenciesMeta?.[name]?.optional);

export function systemPackages() {
  const editor = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  return new Set([editor.name, ...requiredPeers(editor)]);
}

const SOURCE = /\.(m?[jt]sx?|astro|css)$/;
const builtins = new Set(builtinModules);
const STATEMENT = '(?:^|[;}])\\s*';

/** The packages a folder's code imports by name (`from 'motion'`, `import('…')`, CSS `@import '…'`;
 * not `import type`, which ships nothing), each with the files that import it: not node's own, the site's aliases
 * (@theme/, @site/, @data/, @saturn/, an app's @app/self) or Vite's and Astro's virtual modules. */
export function importsIn(folder) {
  const found = new Map();
  if (!existsSync(folder)) return found;
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !SOURCE.test(entry.name)) continue;
    const file = join(entry.parentPath, entry.name);
    if (posix(relative(folder, file)).split('/').includes('node_modules')) continue;
    const code = readFileSync(file, 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
    const specifiers = [
      ...code.matchAll(new RegExp(`${STATEMENT}(?:import|export)\\s+(?!type\\b)[\\w*{}\\s,$]*?\\bfrom\\s*['"]([^'"]+)['"]`, 'gm')),
      ...code.matchAll(new RegExp(`${STATEMENT}import\\s*['"]([^'"]+)['"]`, 'gm')),
      ...code.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g),
      ...code.matchAll(/@import\s+(?:url\()?\s*['"]([^'"]+)['"]/g),
    ].map((m) => m[1]);
    for (const specifier of specifiers) {
      if (
        /^(\.|\/|node:|@theme\/|@site\/|@data\/|@saturn\/|@app\/self$|virtual:|astro:|cloudflare:|https?:|data:|\$)/.test(specifier) ||
        specifier.startsWith('#')
      )
        continue;
      const name = packageName(specifier);
      if (builtins.has(name)) continue;
      if (!found.has(name)) found.set(name, []);
      found.get(name).push(file);
    }
  }
  return found;
}

export const ownerId = (kind, id) => `${kind === 'app' ? 'app' : 'theme'}/${id}`;

const slug = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A work an app or a theme declares (an entry of its `thirdParty`), as "Licenses" shows it, with its licence's text:
 * an npm package's from its folder (its id its name), with the `author` and the licence `file` (in the app's or the
 * theme's folder) it declares in place of what the package does not have; another work's as declared, with the text of
 * its licence file (its id `<owner>/<its name>`). A theme's icon packs are not declared: their manifests say it
 * (iconPackWorks). @param {object} entry @param {{ folder: string, owner: string }} where */
export function declaredWork(entry, { folder, owner }) {
  const own = (file) => (typeof file === 'string' && existsSync(join(folder, file)) ? read(join(folder, file)) : null);
  if (entry.package) {
    const dir = packageDir(entry.package, folder);
    const info = dir ? packageInfo(dir) : { name: entry.package, version: null, author: null, license: null, text: null };
    const author = entry.author ?? info.author;
    const fromFile = typeof entry.file === 'string';
    const text = fromFile ? own(entry.file) : info.standard || !info.text ? standardText(info.license, author) : info.text;
    return {
      name: info.name,
      version: info.version,
      license: info.license,
      id: entry.package,
      author,
      text,
      kind: entry.kind,
      ...(!fromFile && text && (info.standard || !info.text) ? { standard: true } : {}),
    };
  }
  return {
    id: `${owner}/${slug(String(entry.name ?? ''))}`,
    name: entry.name,
    version: entry.version ?? null,
    author: entry.author,
    license: entry.license,
    kind: entry.kind,
    text: own(entry.file),
  };
}

export function declaredWorks({ license, thirdParty }, where) {
  const file = join(where.folder, OWN_LICENSE_FILE);
  const text = license && license !== UNLICENSED && existsSync(file) ? read(file) : null;
  return { license, text, works: (Array.isArray(thirdParty) ? thirdParty : []).map((entry) => declaredWork(entry, where)) };
}

/** What is wrong with what an app or a theme declares (`license`, its own licence, and `thirdParty`, the third-party
 * work it brings), as sentences for npm run check:content: a declaration that is missing or not as it must be, a
 * package it imports that is not declared (or one declared it does not import), a work without a licence it can show,
 * and a licence file that is not there. `where`: the file it is declared in; `what`: the app or the theme, as a sentence
 * names it; `owner`: its id (ownerId).
 * @param {{ license: unknown, thirdParty: unknown, folder: string, where: string, what: string, owner: string,
 *   root: string }} declared */
export function declarationProblems({ license, thirdParty, folder, where, what, owner, root }) {
  const problems = [];
  const fix = `Write it in ${where}.`;
  const rel = (file) => posix(relative(root, join(folder, file)));
  if (typeof license !== 'string' || !license.trim())
    problems.push(
      `${where}: the licence of ${what} itself is missing (license: "${UNLICENSED}" when all rights are reserved, else e.g. "MIT"). ${fix}`,
    );
  else if (license !== UNLICENSED && !existsSync(join(folder, OWN_LICENSE_FILE)))
    problems.push(`${where}: ${what} has the licence ${license}, but ${rel(OWN_LICENSE_FILE)} with the licence text does not exist.`);
  if (!Array.isArray(thirdParty)) {
    problems.push(
      `${where}: thirdParty is missing, the list of what ${what} brings from others: fonts, icons, libraries and images ([] when there is nothing). ${fix}`,
    );
    return problems;
  }
  const system = systemPackages();
  const declared = new Set();
  for (const [i, entry] of thirdParty.entries()) {
    const at = `${where}: thirdParty[${i}]`;
    if (!entry || typeof entry !== 'object') {
      problems.push(`${at} is not a work: { "package", "kind" } or { "name", "author", "license", "file", "kind" }.`);
      continue;
    }
    if (!LICENSE_KINDS.includes(entry.kind)) problems.push(`${at}: kind must be ${LICENSE_KINDS.join(', ')}.`);
    if (typeof entry.file === 'string' && !existsSync(join(folder, entry.file)))
      problems.push(`${at}: the licence file ${rel(entry.file)} does not exist.`);
    if (entry.package) {
      declared.add(entry.package);
      if (system.has(entry.package))
        problems.push(
          `${at}: ${entry.package} is part of the editor (its peerDependencies), and its licence is already listed under the editor. Remove it.`,
        );
      else if (!packageDir(entry.package, folder)) problems.push(`${at}: the package ${entry.package} is not installed (npm install).`);
      else
        problems.push(
          ...workProblems(declaredWork(entry, { folder, owner }), at).map((p) =>
            p.includes('licence text')
              ? `${p} Put the licence text in a file in the folder, and write it as file.`
              : p.includes('who made it')
                ? `${p} Write it as author.`
                : p,
          ),
        );
    } else {
      for (const key of ['name', 'author', 'license', 'file'])
        if (typeof entry[key] !== 'string' || !entry[key].trim())
          problems.push(
            `${at}: a work that is not an npm package needs ${key}: its name, who made it, the name of the licence and the file with the licence.`,
          );
    }
  }
  const imported = importsIn(folder);
  for (const [name, files] of imported) {
    if (system.has(name) || declared.has(name)) continue;
    problems.push(
      `${posix(relative(root, files[0]))}: ${what} uses the package ${name}, but it is not in thirdParty in ${where}, so its licence cannot be shown. Write { "package": "${name}", "kind": "…" } there.`,
    );
  }
  for (const name of declared)
    if (!imported.has(name) && !system.has(name))
      problems.push(`${where}: ${what} has ${name} in thirdParty, but does not use it. Remove it.`);
  return problems;
}

/** What is missing for the licences of the packages the site's and the editor's code imports (in `folders`, from the
 * site's folder) and those they depend on to be shown, as sentences: more than the build ships (a package the server
 * or the build alone runs too), so that whatever is shipped has one. `skip`: the packages an app or a theme declares,
 * checked with what it gives in place of what a package lacks (declarationProblems); those they depend on are not.
 * @param {string} root @param {string[]} folders @param {Set<string>} [skip] */
export function codePackageProblems(root, folders, skip = new Set()) {
  const problems = [];
  const seen = new Set();
  const walk = (name, from, by) => {
    const dir = packageDir(name, from);
    if (!dir || seen.has(dir)) return;
    seen.add(dir);
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    if (pkg.os || pkg.cpu) return;
    if (!pkg.private && !skip.has(name)) problems.push(...workProblems(packageInfo(dir), by));
    for (const next of [...Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies }), ...requiredPeers(pkg)])
      walk(next, dir, `${by.split(':')[0]}: the package ${name}`);
  };
  for (const folder of folders)
    for (const [name, files] of importsIn(join(root, folder))) walk(name, dirname(files[0]), posix(relative(root, files[0])));
  return problems;
}

const PACKAGE = fileURLToPath(new URL('..', import.meta.url));
/** Whether a file is this package's own (not one of the packages it uses). @param {string} file */
const isOwn = (file) => {
  const path = posix(relative(PACKAGE, file));
  return !path.startsWith('../') && !isAbsolute(path) && !path.split('/').includes('node_modules');
};
/** The folder of the package a file of the bundle is in, but none for this package's own: those are where the editor,
 * the site's pages or the standard theme bring what they use. @param {string} file */
const libraryDirOf = (file) => (isOwn(file) ? null : packageDirOf(file));

function whereOf(file, root) {
  const inPackage = posix(relative(PACKAGE, file));
  if (isOwn(file)) {
    if (inPackage.startsWith('theme/')) return ownerId('theme', 'saturn');
    if (/^(site|pages|defaults)\//.test(inPackage) && !inPackage.startsWith('pages/editor/')) return 'site';
    return 'editor';
  }
  const path = posix(relative(root, file));
  const own = path.match(/^src\/(themes|apps)\/([^/]+)\//);
  if (own) return ownerId(own[1] === 'apps' ? 'app' : 'theme', own[2]);
  return 'site';
}

const HELPERS = [
  [/^\0vite\//, 'vite'],
  [/^\0rolldown\//, 'rolldown'],
];
const OWN_VIRTUAL = [
  /^\0virtual:(app-folders|theme-icons|icon\/[a-z0-9_]+|material-symbols|theme-coverage|site-facts)$/,
  /^\0site-theme-icons?(:|$)/,
  /^\0app-self:/,
];

export const UNSPLASH_LICENSE = 'Unsplash License';

/** The photo of each edition the CMS carries (release-notes/editions/<line>.json and .webp, one per minor line, shown on
 * the start screen after an update) as a work in "Licenses": an image in the editor, its id `editions/<line>`, named after its place
 * (en-US, else "Photo for Morpheme <line>"), by its photographer (else "Unsplash") under the Unsplash License
 * (license-texts/Unsplash.txt).
 * @param {string} cmsRoot the CMS package's folder @returns {object[]} */
export function editionWorks(cmsRoot) {
  const dir = join(cmsRoot, 'release-notes', 'editions');
  if (!existsSync(dir)) return [];
  const text = read(fileURLToPath(new URL('./license-texts/Unsplash.txt', import.meta.url)));
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const line = f.slice(0, -'.json'.length);
      const edition = JSON.parse(readFileSync(join(dir, f), 'utf8'));
      return {
        id: `editions/${line}`,
        name: edition.place?.['en-US'] ?? (edition.name || `Photo for Morpheme ${line}`),
        version: null,
        author: edition.photo?.by ?? 'Unsplash',
        license: UNSPLASH_LICENSE,
        text,
        kind: 'image',
        where: ['editor'],
      };
    });
}

/** An app or a theme as licensesIntegration takes it: its kind and id, its name, version and who made it, its manifest
 * (its defineApp or its theme.json, with `license` and `thirdParty`), its folder, and whether the site is built with it
 * (an app installed; the theme in use, and the standard theme it builds on).
 * @typedef {{ kind: 'app' | 'theme', id: string, name: string, version?: string | null, author: string,
 *   manifest: { license?: string, thirdParty?: object[] }, folder: string, inUse: boolean }} Owner */

/** The apps (all in src/apps/, their defineApp as `load` loads it) and the themes (all in src/themes/, their
 * theme.json) as licensesIntegration takes them; `themesInUse`: those the site is built with.
 * @param {string} root @param {(id: string) => Promise<any>} load @param {string[]} themesInUse
 * @returns {Promise<Owner[]>} */
export async function siteOwners(root, load, themesInUse) {
  const installed = installedApps(root);
  const apps = [];
  for (const id of appIds(root).filter((x) => existsSync(join(root, 'src/apps', x, 'index.ts')))) {
    const app = await load(id);
    apps.push({
      kind: 'app',
      id,
      name: app.label,
      version: app.version ?? null,
      author: app.publisher,
      manifest: app,
      folder: join(root, 'src/apps', id),
      inUse: installed.includes(id),
    });
  }
  const dir = join(root, 'src/themes');
  const folders = [
    { id: 'saturn', folder: fileURLToPath(new URL('../theme', import.meta.url)) },
    ...(existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : [])
      .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'theme.json')))
      .map((d) => ({ id: d.name, folder: join(dir, d.name) })),
  ];
  const themes = folders.map(({ id, folder }) => {
    const manifest = JSON.parse(readFileSync(join(folder, 'theme.json'), 'utf8'));
    return {
      kind: 'theme',
      id,
      name: manifest.name,
      version: manifest.version ?? null,
      author: manifest.author,
      manifest,
      folder,
      inUse: themesInUse.includes(id),
    };
  });
  return [...apps, ...themes];
}

/** The Astro integration that finds the licences of what the build ships and writes them, with the icon sets' and the
 * apps' and themes' own and declared, to dist/editor/licenses.json (see the top of this file). `iconPacks`: the icon
 * packs there are, the system's and the themes' (IconPack); `owners`: the apps and the themes (Owner, siteOwners).
 * Stops the build when
 * something shipped has no licence it can show, or comes from somewhere the list cannot name.
 * @param {{ root: string, iconPacks: () => IconPack[], owners: () => Promise<Owner[]> }} options
 * @returns {import('astro').AstroIntegration} */
export function licensesIntegration({ root, iconPacks, owners }) {
  const shipped = new Map();
  const unknown = new Set();
  const note = (dir, kind, where, via) => {
    if (!shipped.has(dir)) shipped.set(dir, { kinds: new Set(), where: new Set(), via: new Set() });
    const x = shipped.get(dir);
    x.kinds.add(kind);
    if (where) x.where.add(where);
    if (via && via !== dir) x.via.add(via);
  };
  const helperOf = (id) => HELPERS.find(([re]) => re.test(id))?.[1];

  const cssImports = (file, seen = new Set()) => {
    if (seen.has(file) || !existsSync(file)) return [];
    seen.add(file);
    const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    return [...css.matchAll(/@import\s+(?:url\()?\s*['"]([^'"]+)['"]/g)].flatMap(([, spec]) =>
      spec.startsWith('.') ? cssImports(join(dirname(file), spec), seen) : /^(\/|https?:|data:)/.test(spec) ? [] : [{ spec, file }],
    );
  };

  const plugin = {
    name: 'site-licenses',
    generateBundle(_, bundle) {
      const client = this.environment?.name === 'client';
      const info = (id) => this.getModuleInfo(id);
      const usersOf = (id) => {
        const found = [];
        const seen = new Set([id]);
        let next = [id];
        while (next.length && found.length < 50) {
          const after = [];
          for (const m of next)
            for (const by of [...(info(m)?.importers ?? []), ...(info(m)?.dynamicImporters ?? [])]) {
              if (seen.has(by)) continue;
              seen.add(by);
              if (by.startsWith('\0') || libraryDirOf(by)) after.push(by);
              else found.push({ where: whereOf(by.split('?')[0], root), via: libraryDirOf(m) });
            }
          next = after;
        }
        return found;
      };
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset') {
          for (const original of file.originalFileNames ?? []) {
            if (original.endsWith('@_@astro')) continue;
            const dir = original.includes('node_modules/') ? packageDirOf(resolve(root, original)) : null;
            if (dir) note(dir, /\.(woff2?|ttf|otf|eot)$/i.test(original) ? 'font' : 'library', null);
          }
          continue;
        }
        for (const id of file.moduleIds ?? Object.keys(file.modules)) {
          const path = id.split('?')[0];
          if (/\.css$/.test(path) && (!path.includes('/node_modules/') || isOwn(path)) && !id.startsWith('\0'))
            for (const { spec, file: by } of cssImports(path)) {
              const dir = packageDir(packageName(spec), dirname(by));
              if (dir) note(dir, 'library', whereOf(by, root));
              else unknown.add(`${posix(relative(root, by))}: ${spec}`);
            }
          if (!client) continue;
          if (id.startsWith('\0')) {
            const helper = helperOf(id);
            if (helper) note(packageDir(helper, root), 'library', 'site');
            else if (!OWN_VIRTUAL.some((re) => re.test(id))) unknown.add(id.slice(1));
            continue;
          }
          if (isOwn(path)) {
            note(realpathSync(PACKAGE), 'library', whereOf(path, root));
            continue;
          }
          const dir = packageDirOf(path);
          if (!dir) continue;
          const users = usersOf(id);
          if (!users.length) note(dir, 'library', 'site');
          for (const { where, via } of users) note(dir, 'library', where, via);
        }
      }
    },
  };

  return {
    name: 'site-licenses',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => updateConfig({ vite: { plugins: [plugin] } }),
      'astro:build:done': async ({ dir, logger }) => {
        const built = fileURLToPath(dir);
        const pages = readdirSync(built, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
        if (pages.some((f) => readFileSync(join(built, f), 'utf8').includes('<astro-island')))
          note(packageDir('astro', root), 'library', 'site');
        const problems = [...unknown].map(
          (id) =>
            `${id}: ships with the site, but not from a package, so its licence cannot be found. Write in packages/editor/lib/licenses.mjs where it comes from.`,
        );

        const works = new Map();
        const add = (work) => {
          const had = works.get(work.id);
          works.set(work.id, had ? { ...work, ...had, where: [...new Set([...had.where, ...work.where])].sort() } : work);
        };
        for (const [dir, x] of shipped) {
          const info = packageInfo(dir);
          const via = [...x.via].map((d) => packageInfo(d).name).filter((n) => n !== info.name);
          const work = {
            ...info,
            id: info.name,
            kind: x.kinds.has('font') ? 'font' : 'library',
            where: [...x.where].sort(),
            ...(via.length ? { via: [...new Set(via)].sort() } : {}),
          };
          problems.push(...workProblems(work, 'Licenses'));
          add(work);
        }
        const packs = iconPacks();
        const packWorks = new Map();
        for (const pack of packs) {
          const own = iconPackWorks(pack, root);
          own[0].where = [...(pack.inUse ? ['editor', 'site'] : []), ...(pack.theme ? [ownerId('theme', pack.theme)] : [])];
          for (const work of own) {
            problems.push(...workProblems(work, `The icon pack ${pack.name}`));
            const had = works.get(work.id);
            works.set(work.id, had ? { ...had, via: [...new Set([...(had.via ?? []), ...(work.via ?? [])])].sort() } : work);
          }
          if (pack.theme) packWorks.set(pack.theme, [...(packWorks.get(pack.theme) ?? []), ...own.map((w) => w.id)]);
        }

        for (const work of editionWorks(fileURLToPath(new URL('..', import.meta.url)))) {
          problems.push(...workProblems(work, `The edition ${work.id}`));
          add(work);
        }

        const owned = [];
        for (const o of await owners()) {
          const id = ownerId(o.kind, o.id);
          const { license, text, works: declared } = declaredWorks(o.manifest, { folder: o.folder, owner: id });
          for (const work of declared) {
            const shippedAs = works.get(work.id);
            if (shippedAs && work.kind !== 'icons') works.set(work.id, { ...shippedAs, kind: work.kind });
            else if (!shippedAs) add({ ...work, where: [], ...(o.inUse ? { shipped: false } : {}) });
            if (o.inUse) add({ ...works.get(work.id), where: [id] });
          }
          const through = [...works.values()].filter(
            (w) => w.where.includes(id) && !w.where.some((x) => x === 'editor' || x === 'site') && !declared.some((d) => d.id === w.id),
          );
          owned.push({
            id,
            kind: o.kind,
            key: o.id,
            name: o.name,
            version: o.version ?? null,
            author: o.author,
            license: license ?? null,
            text,
            works: [
              ...declared.map((w) => w.id),
              ...through.map((w) => w.id).sort(),
              ...(o.kind === 'theme' ? (packWorks.get(o.id) ?? []) : []),
            ],
            inUse: o.inUse,
          });
        }
        if (problems.length) throw new Error(`The licences cannot be shown:\n${[...new Set(problems)].join('\n')}`);
        const all = [...works.values()].sort((a, b) => a.name.localeCompare(b.name));
        mkdirSync(join(built, 'editor'), { recursive: true });
        writeFileSync(join(built, 'editor', 'licenses.json'), `${JSON.stringify({ works: all, owners: owned })}\n`);
        logger.info(
          `${shipped.size} packages on the site and in the editor, ${packs.length} icon packs and ${owned.length} apps and themes with their licences in editor/licenses.json.`,
        );
      },
    },
  };
}

/** An app's or a theme's licences as the store's catalog has them (StoreLicenses in src/editor/data/store/licenseData.ts): its own licence's
 * name, and each work's name, version, who made it, its licence's name and kind, without the texts.
 * @param {{ license?: string, thirdParty?: object[] }} manifest @param {{ folder: string, owner: string }} where */
export function storeLicenses(manifest, where) {
  const { license, works } = declaredWorks(manifest, where);
  return { license, works: works.map(({ name, version, author, license, kind }) => ({ name, version, author, license, kind })) };
}
