import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import fs from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config } from './site/siteConfig.mjs';
import { withSiteModules } from './site/siteModules.mjs';
import { linksDigest } from './site/linksDigest.mjs';
import { rehypePlugins, remarkPlugins } from './site/markdownPlugins.mjs';
import { rehypeDivider } from './lib/rehype-divider.mjs';
import { csp, joined } from './lib/csp.mjs';
import { criticalCss } from './lib/criticalBuild.mjs';
import { imageLoading } from './lib/imageLoadingBuild.mjs';
import { appBuilds, appFoldersPlugin } from './lib/apps.mjs';
import { appSelf } from './site/appSelf.mjs';
import { appCss } from './site/appCss.mjs';
import { buildFile } from './lib/storage/site.mjs';
import { DRAWN } from './pages/drawn.mjs';
import { isNoindex } from './site/noindex.mjs';
import { line } from './lib/scheduled.mjs';
import { isShown } from './lib/versions.mjs';
import { writeMaterialShards } from './site/materialSymbols.mjs';
import { activeTheme, aliases, ssr, iconPackLicenses, STANDARD_THEME, themeIcon, themePlugin } from './site/theme.mjs';
import { licensesIntegration, siteOwners } from './lib/licenses.mjs';

const ROOT = `${process.cwd()}/`;
const DATABASE = config.storage?.content !== 'github';
const BUILT = DATABASE && config.deploy?.pages === 'html';
const buildEnv = fileURLToPath(new URL('lib/storage/buildEnv.mjs', import.meta.url));

/** Sorted after `/[...slug]`, so a built page wins its address. */
const UNBUILT = '/[...unbuilt]';

const PAGES = {
  '/': 'index.astro',
  '/[...slug]': '[...slug].astro',
  '/404': '404.astro',
  '/blog': 'blog/index.astro',
  '/blog/tags/[category]': 'blog/tags/[category].astro',
  '/new': 'new.astro',
  '/rss.xml': 'rss.xml.js',
  '/search.json': 'search.json.js',
  '/robots.txt': 'robots.txt.js',
  '/_headers': 'headers.js',
  '/editor': 'editor/index.astro',
  '/editor/build-installs.json': 'editor/build-installs.json.js',
  '/editor/code-images.json': 'editor/code-images.json.js',
  '/editor/manifest.webmanifest': 'editor/manifest.webmanifest.js',
  '/editor/sw.js': 'editor/sw.js.js',
  '/editor/thumbnails.json': 'editor/thumbnails.json.js',
  '/editor/version.json': 'editor/version.json.js',
};

/** A build without a host's adapter keeps the Worker's own module as an import it never runs. A build that draws the pages from the
 * database reads the copy of it there.
 * @returns {import('vite').Plugin[]} */
const workersModule = () => [
  {
    name: 'morpheme-build-env',
    apply: 'build',
    enforce: 'pre',
    applyToEnvironment: (environment) => BUILT && environment.name === 'prerender',
    resolveId: (id) => (id === 'cloudflare:workers' ? buildEnv : null),
  },
  {
    name: 'morpheme-workers-module',
    resolveId: (id) => (id === 'cloudflare:workers' ? { id, external: true } : null),
  },
];

/** The addresses the build drew from the database, which `/sitemap-content.xml` lists. */
const fromDatabase = new Set();

const PRIVATE_FILES = [
  '.env',
  '.env.*',
  '.dev.vars',
  '.dev.vars.*',
  '.npmrc',
  '.yarnrc',
  '.yarnrc.yml',
  '*.{crt,pem,key,p12,pfx,cer,der,p8,jks}',
  '**/.git/**',
  '**/.wrangler/**',
  '**/.morpheme/**',
];

/** @returns {import('astro').AstroIntegration} */
const pagesIntegration = () => ({
  name: 'morpheme-pages',
  hooks: {
    'astro:config:setup': async ({ command, injectRoute, addMiddleware, updateConfig, logger }) => {
      const componentsPath = (config.componentsPath || process.env.MORPHEME_COMPONENTS_PATH)?.replace(/\/$/, '');
      const html = BUILT && command === 'build';
      const pages = {
        ...PAGES,
        ...(componentsPath ? { [componentsPath]: 'components.astro' } : {}),
        ...(DATABASE ? DRAWN : {}),
        ...(html ? { [UNBUILT]: 'unbuilt.astro' } : {}),
      };
      for (const [pattern, file] of Object.entries(pages))
        injectRoute({
          pattern,
          entrypoint: fileURLToPath(new URL(`pages/${file}`, import.meta.url)),
          ...(DATABASE && pattern in DRAWN ? { prerender: html } : {}),
          ...(pattern === UNBUILT ? { prerender: false } : {}),
        });
      addMiddleware({ entrypoint: new URL('pages/drawn.mjs', import.meta.url), order: 'pre' });
      if (!html) return;
      const { contentForBuild } = await import('./lib/deploy/buildContent.mjs');
      process.once('exit', () => fs.rmSync(buildFile(process.cwd()), { force: true }));
      const { live, setUp, change } = await contentForBuild(config.deploy, process.cwd());
      if (change) updateConfig({ vite: { define: { __CHANGE_SHOWN__: JSON.stringify(change) } } });
      const database = live ? 'live database' : 'database on this computer';
      if (setUp) logger.info(`The pages are drawn from the ${database}.`);
      else logger.warn(`The ${database} is not set up yet, so the pages are drawn from the site's files only.`);
    },
    'astro:build:done': ({ assets, dir }) => {
      if (!BUILT) return;
      for (const pattern of Object.keys(DRAWN).filter((route) => route.includes('[')))
        for (const file of assets.get(pattern) ?? [])
          fromDatabase.add(decodeURI(`/${file.href.slice(dir.href.length).replace(/index\.html$/, '')}`));
    },
  },
});

const themesBuilt = () => [...new Set([activeTheme(), STANDARD_THEME])];
const CSS_TARGET = ['chrome123', 'edge123', 'firefox120', 'safari17.5'];

/** @param {string} file */
const frontMatter = (file) => fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';

/** @param {string} fm @param {string} name */
const field = (fm, name) => fm.match(line(name))?.[1].trim() ?? '';
/** The .md files of the pages the site shows in a folder (none when the site has no folder of them yet). @param {string} dir */
const markdown = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true, encoding: 'utf8' })
        .filter((f) => f.endsWith('.md') && isShown(fs.readFileSync(join(dir, f), 'utf8')))
    : [];
const elsewhere = [
  ...markdown('src/content/pages').map((f) => {
    const fm = frontMatter(`src/content/pages/${f}`);
    return [field(fm, 'path') || `/${f.slice(0, -3)}/`, fm, true];
  }),
  ...markdown('src/content/blog').map((f) => [`/${f.slice(0, -3)}/`, frontMatter(`src/content/blog/${f}`), false]),
]
  .filter(
    ([own, fm, page]) =>
      (field(fm, 'canonical') && field(fm, 'canonical') !== own) ||
      field(fm, 'noindex') === 'true' ||
      (page && field(fm, 'status') === 'unlisted'),
  )
  .map(([own]) => own);
const blogPath = JSON.parse(fs.readFileSync('src/data/standard-pages.json', 'utf8')).blog;
const blogFile = markdown('src/content/pages').find(
  (f) => (field(frontMatter(`src/content/pages/${f}`), 'path') || `/${f.slice(0, -3)}/`) === blogPath,
);
const blogPage = blogFile ? frontMatter(`src/content/pages/${blogFile}`) : '';
if ((field(blogPage, 'canonical') && ![blogPath, '/blog/'].includes(field(blogPage, 'canonical'))) || field(blogPage, 'noindex') === 'true')
  elsewhere.push('/blog/');

export async function siteConfig() {
  const { siteSources } = await import('./site/siteCsp.mjs');
  return defineConfig({
    site: `https://${config.domain}`,
    trailingSlash: 'always',
    build: { format: 'directory', inlineStylesheets: 'never' },
    markdown: {
      processor: unified({
        remarkPlugins,
        rehypePlugins: rehypePlugins({ digest: linksDigest(), play: themeIcon('play_arrow-fill'), check: themeIcon('check') }),
      }),
    },
    integrations: [
      pagesIntegration(),
      {
        name: 'client-interact-directive',
        hooks: {
          'astro:config:setup': ({ addClientDirective }) =>
            addClientDirective({ name: 'interact', entrypoint: fileURLToPath(new URL('site/directives/interact.mjs', import.meta.url)) }),
        },
      },
      react(),
      sitemap({
        filter: (page) => {
          const { pathname } = new URL(page);
          return !isNoindex(pathname) && !elsewhere.includes(pathname) && !fromDatabase.has(decodeURI(pathname));
        },
        ...(DATABASE ? { customSitemaps: [`https://${config.domain}/sitemap-content.xml`] } : {}),
      }),
      criticalCss(),
      {
        name: 'material-symbols-shards',
        hooks: { 'astro:build:done': ({ dir }) => writeMaterialShards(fileURLToPath(dir)) },
      },
      imageLoading(),
      csp({ site: joined(...siteSources()), drawn: BUILT ? Object.keys(DRAWN) : [] }),
      appBuilds(ROOT),
      licensesIntegration({
        root: ROOT,
        iconPacks: iconPackLicenses,
        owners: () =>
          withSiteModules((load) => siteOwners(ROOT, async (id) => (await load(`/src/apps/${id}/index.ts`)).default, themesBuilt())),
      }),
    ],
    vite: {
      build: { cssTarget: CSS_TARGET },
      server: { fs: { deny: PRIVATE_FILES } },
      plugins: [themePlugin(), appFoldersPlugin(ROOT), appSelf(), appCss(), workersModule()],
      resolve: { alias: aliases(), noExternal: ssr.noExternal },
      ssr,
      optimizeDeps: { include: ['unified > extend', 'remark-parse > mdast-util-from-markdown > micromark > debug'] },
    },
  });
}
