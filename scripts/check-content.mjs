import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, settings } from '../site/siteConfig.mjs';
import { settingProblems } from '../lib/siteSettings.mjs';
import { createServer } from 'vite';
import {
  aliases,
  ssr,
  blockProblems,
  iconPackProblems,
  motionProblems,
  installedThemes,
  themeFolder,
  themePlugin,
  themeProblems,
} from '@morphemecms/cms/site/theme.mjs';
import { svgFileProblems } from '@morphemecms/cms/site/icons.mjs';
import { appFoldersPlugin, appIdProblems, appIds, appWorkersProblems, leftOutApps, writeAppWorkers } from '@morphemecms/cms/lib/apps.mjs';
import { isOlderApp } from '@morphemecms/cms/lib/serverCode.mjs';
import { RECORD } from '@morphemecms/cms/lib/storeEntries.mjs';
import { readManifest } from '@morphemecms/cms/lib/appManifest.mjs';
import { roleOf } from '@morphemecms/cms/lib/storeCategories.mjs';
import { appSelf } from '@morphemecms/cms/site/appSelf.mjs';
import { appCss } from '@morphemecms/cms/site/appCss.mjs';
import { caseCollisionProblems } from '@morphemecms/cms/lib/caseCollisions.mjs';
import { codePackageProblems, declarationProblems, ownerId } from '@morphemecms/cms/lib/licenses.mjs';
import { breakpointProblems } from '@morphemecms/cms/site/breakpoints.mjs';
import { tailwindProblems } from '@morphemecms/cms/site/tailwind.mjs';
import { siteProblems as appCssProblems } from './check-app-css.mjs';
import { siteProblems as appClassProblems } from './check-app-classes.mjs';
import { themeTokenProblems } from '../site/themeTokens.mjs';
import { casingProblems } from '../site/casing.mjs';
import { BUILD_SETTINGS_PATH } from '../lib/build-settings.mjs';
import { buildSettingsProblems } from './build-settings-problems.mjs';
import { textProblems } from './text-problems.mjs';
import { notesOf, releaseProblems } from './releases.mjs';
import { alreadyChecked } from './already-checked.mjs';
import { usesCiBuild, BUILD_COMMAND } from '../lib/build-command.mjs';
import { oldPreviewWarnings } from '../lib/previewAddress.mjs';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { editorTextOf, SECTION_LINE } from '../lib/storage/pageFileBlocks.mjs';
import { isPageFilePath } from '../lib/storage/pagePaths.mjs';
import { idsOfPage, pagesIn, sharedIdProblems } from '../lib/storage/pageFileIds.mjs';
import { DRAFTS, isDraftPage } from '../lib/versions.mjs';

if (process.env.MORPHEME_CONTENT_CHECKED) {
  let head = '';
  try {
    head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {}
  if (alreadyChecked(process.env.MORPHEME_CONTENT_CHECKED, head)) {
    console.log(`check:content already ran for ${head.slice(0, 7)}`);
    process.exit(0);
  }
}

const building = Boolean(process.env.MORPHEME_BUILD) || process.env.npm_lifecycle_event === 'prebuild';
const root = `${process.cwd()}/`;
const own = relative(root, fileURLToPath(new URL('..', import.meta.url)));
const { allowedCspProblems, appCspProblems } = await import('../site/siteCsp.mjs');
const { appCookieProblems } = await import('../site/appCookies.mjs');

function fail(problems) {
  console.error(`\nThe content does not follow the editor's rules (${problems.length}):\n`);
  for (const line of problems) console.error(`  ${line}`);
  console.error("\nFix the files (or the block's fields in src/apps/<app>/blocks/), then build the site again.\n");
  process.exit(1);
}

const pathsIn = (...folders) =>
  folders
    .filter((dir) => existsSync(dir))
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile() && /\.(md|json)$/.test(e.name))
        .map((e) => join(e.parentPath, e.name).replaceAll('\\', '/')),
    );
const files = [...pathsIn('src/content', 'src/data'), config.siteRedirects.rules, config.siteRedirects.map].map((path) => ({
  path,
  text: editorTextOf(readFileSync(path, 'utf8')),
}));
const pagePaths = pathsIn('src/content', DRAFTS).filter(isPageFilePath);
const pageFiles = new Map(pagePaths.map((path) => [path, readFileSync(path, 'utf8')]));
const isDraftFile = (path) => path.startsWith(`${DRAFTS}/`) || isDraftPage(pageFiles.get(path));
const sharedIds = sharedIdProblems(pagesIn(pageFiles).map(idsOfPage));
const [sharedByDrafts, sharedByPages] = [true, false].map((wanted) =>
  sharedIds.flatMap(({ paths, problem }) => (paths.every(isDraftFile) === wanted ? [problem] : [])),
);

const manifests = new Map(appIds(root).map((id) => [id, readManifest(join(root, 'src/apps', id))]));
const invalid = [];
for (const [id, { problems }] of manifests) {
  const dir = join(root, 'src/apps', id);
  const older = building && !existsSync(join(dir, RECORD)) && isOlderApp(dir);
  for (const problem of problems) {
    const found = `src/apps/${id}/app.json: ${problem}`;
    if (older) console.warn(`Warning: ${found}`);
    else invalid.push(found);
  }
}
if (invalid.length) fail(invalid);

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  plugins: [themePlugin(), appFoldersPlugin(process.cwd()), appSelf(), appCss()],
  resolve: { alias: aliases() },
  ssr,
  server: { middlewareMode: true, hmr: false, ws: false },
});
let result, enTexts;
const licenses = [];
const declared = new Set();
let catalog = {};
const releases = [];
try {
  const { problemsOf } = await server.ssrLoadModule('@morphemecms/cms/src/editor/data/save/checkSite.ts');
  result = problemsOf(files);
  for (const { path, text } of files)
    if (path.endsWith('.md'))
      for (const [, id] of text.matchAll(SECTION_LINE))
        result.problems.push(`${path}: the block ${id} can't be read, so visitors would see its JSON.`);
  const mine = await server.ssrLoadModule('@morphemecms/cms/src/editor/data/settings/site.ts');
  if (!files.some((f) => f.path.endsWith('/_list.json'))) {
    if (mine.collectionsFor(files) !== mine.collections)
      result.problems.push('Own lists: a site without a _list.json must have the same lists as before.');
  }
  const fixture = [
    {
      path: `${config.folders.data}/services/_list.json`,
      text: JSON.stringify({ version: 1, label: 'Services', fields: ['title', 'text'] }),
    },
    { path: `${config.folders.data}/services/web.json`, text: JSON.stringify({ title: 'Web', order: 1 }) },
    {
      path: `${config.folders.data}/team/_list.json`,
      text: JSON.stringify({
        version: 2,
        label: 'Team',
        fields: [
          { id: 'text', kind: 'text' },
          { id: 'text-2', kind: 'text', label: 'Role' },
        ],
      }),
    },
    { path: `${config.folders.data}/team/anna.json`, text: JSON.stringify({ text: 'Anna', 'text-2': 'Lead', order: 1 }) },
  ];
  const own = mine.collectionsFor(fixture).find((c) => c.id === 'services');
  const team = mine.collectionsFor(fixture).find((c) => c.id === 'team');
  if (JSON.stringify(team?.fieldKinds) !== JSON.stringify({ text: 'text', 'text-2': 'text' }))
    result.problems.push('Own lists: a list with two body texts does not give each field its kind (fieldKinds).');
  const rows = mine.listRowsOf(fixture).services;
  if (
    !own ||
    !mine.listsShown(fixture).includes('services') ||
    rows?.length !== 1 ||
    rows[0].slug !== 'web' ||
    mine.listRowsOf(fixture).team?.length !== 1
  )
    result.problems.push('Own lists: a list made from a _list.json is not read as a list (src/editor/data/lists/ownLists.ts).');
  enTexts = textProblems((await server.ssrLoadModule('@morphemecms/cms/src/i18n/en-US/index.ts')).enUS);
  if (existsSync('store/catalog.json')) catalog = JSON.parse(readFileSync('store/catalog.json', 'utf8'));
  for (const [id, manifest] of manifests) {
    const app =
      manifest.manifest ??
      (existsSync(join(root, 'src/apps', id, 'index.ts')) ? (await server.ssrLoadModule(`/src/apps/${id}/index.ts`)).default : null);
    if (!app) continue;
    if (manifest.manifest && roleOf(manifest.manifest) === 'plugin') {
      const { fullCodeProblems } = await import('@morphemecms/cms/lib/sandbox/bundle.mjs');
      for (const problem of await fullCodeProblems(join(root, 'src/apps', id)))
        if (building) console.warn(`Warning: src/apps/${id}: ${problem}`);
        else result.problems.push(`src/apps/${id}: ${problem}`);
    }
    const where = manifest.manifest ? `src/apps/${id}/app.json` : `src/apps/${id}/index.ts`;
    if (!manifest.manifest) for (const x of app.thirdParty ?? []) if (x?.package) declared.add(x.package);
    if (app.version)
      releases.push(
        ...releaseProblems(catalog, {
          kind: 'apps',
          id,
          folder: `src/apps/${id}`,
          version: app.version,
          notes: notesOf(app.releaseNotes),
          where,
        }),
      );
    const found = declarationProblems({
      license: app.license,
      thirdParty: manifest.manifest ? [] : app.thirdParty,
      folder: join(root, 'src/apps', id),
      where,
      what: `the app ${app.name ?? app.label}`,
      owner: ownerId('app', id),
      root,
    });
    licenses.push(...(manifest.manifest ? found.filter((p) => !p.includes('thirdParty')) : found));
  }
} finally {
  await server.close();
}

result.problems.push(...enTexts);
result.problems.push(...installedThemes().flatMap(themeProblems), ...iconPackProblems(), ...motionProblems());
result.problems.push(...blockProblems());
result.problems.push(...svgFileProblems());
result.problems.push(...breakpointProblems(root));
result.problems.push(...tailwindProblems(root));
result.problems.push(...appCssProblems(root));
result.problems.push(...appClassProblems(root));
result.problems.push(...(await import('./check-blocks.mjs')).siteProblems(root));
result.problems.push(...themeTokenProblems(root));
result.problems.push(...appCspProblems());
result.problems.push(...allowedCspProblems());
result.problems.push(...appCookieProblems());
const refused = leftOutApps(root);
const leftOut = building ? Object.keys(refused) : [];
if (leftOut.length) writeAppWorkers(root, leftOut);
result.problems.push(...appWorkersProblems(root, leftOut));
const ids = appIdProblems(root);
result.problems.push(...ids.shared);
for (const [id, problem] of Object.entries(ids.missing))
  if (building && isOlderApp(join(root, 'src/apps', id))) console.warn(`Warning: ${problem}`);
  else result.problems.push(problem);
for (const [id, problems] of Object.entries(refused))
  for (const { file, line, message } of problems) {
    const found = `src/apps/${id}/${file}${line ? `:${line}` : ''}: ${message}`;
    if (building) console.warn(`Warning: left out of the website: ${found}`);
    else result.problems.push(found);
  }
result.problems.push(...caseCollisionProblems(root, [own, 'src']));
for (const theme of installedThemes())
  for (const x of JSON.parse(readFileSync(`${themeFolder(theme)}/theme.json`, 'utf8')).thirdParty ?? [])
    if (x?.package) declared.add(x.package);
result.problems.push(...licenses, ...codePackageProblems(root, [join(own, 'src'), join(own, 'lib'), 'src'], declared));
for (const theme of installedThemes()) {
  const manifest = JSON.parse(readFileSync(`${themeFolder(theme)}/theme.json`, 'utf8'));
  if (manifest.store === true)
    releases.push(
      ...releaseProblems(catalog, {
        kind: 'themes',
        id: theme,
        folder: themeFolder(theme),
        version: manifest.version,
        notes: notesOf(manifest.releaseNotes, true),
        where: `${themeFolder(theme)}/theme.json`,
      }),
    );
}
result.problems.push(...releases);
let tracked = [];
try {
  tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
} catch {}
result.problems.push(...casingProblems(tracked));
result.problems.push(
  ...buildSettingsProblems(BUILD_SETTINGS_PATH, existsSync(BUILD_SETTINGS_PATH) ? readFileSync(BUILD_SETTINGS_PATH, 'utf8') : undefined),
);

for (const warning of oldPreviewWarnings(
  files
    .filter((f) => f.path.startsWith('src/content/pages/') && f.path.endsWith('.md'))
    .map((f) => ({
      file: f.path.slice('src/content/pages/'.length),
      path: readFields(splitFrontmatter(f.text).yaml).path,
    })),
))
  console.warn(`Warning: ${warning}`);

const found = settingProblems(config, settings, files);
for (const { from, note } of settings.report) if (from === 'detected') console.log(note);
result.problems.push(...found.problems);
const drafts = files.filter((f) => f.path.endsWith('.md') && isDraftPage(f.text));
const [ofDrafts, problems] = [true, false].map((wanted) =>
  result.problems.filter((problem) => drafts.some(({ path }) => problem.startsWith(`${path}:`)) === wanted),
);
for (const warning of [...found.warnings, ...ofDrafts, ...sharedByDrafts]) console.warn(`Warning: ${warning}`);

problems.push(...sharedByPages);
if (problems.length) fail(problems);
console.log(`${result.files} files and ${result.blocks} blocks follow the editor's rules.`);

if (existsSync(join(root, 'wrangler.jsonc'))) {
  const wrangler = readFileSync(join(root, 'wrangler.jsonc'), 'utf8');
  const packageFile = join(root, 'package.json');
  const adapter = existsSync(packageFile) && '@astrojs/cloudflare' in (JSON.parse(readFileSync(packageFile, 'utf8')).dependencies ?? {});
  if (adapter && /"build"\s*:\s*\{/.test(wrangler))
    console.warn(
      `Warning: wrangler.jsonc still has a build line, which Cloudflare no longer reads with the adapter. Remove it, and set the Build command in Cloudflare (Workers & Pages, your site, Settings, Build) to "${BUILD_COMMAND}".`,
    );
  else if (!adapter && !usesCiBuild(wrangler))
    console.warn(
      `Warning: wrangler.jsonc's build command is not "${BUILD_COMMAND}", so every save takes the full lane. The next CMS update changes it; or change it now.`,
    );
}
