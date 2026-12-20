import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import fs from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config } from './site/siteConfig.mjs';
import { withSiteModules } from './site/siteModules.mjs';
import { rehypeResponsiveImages } from './site/images.mjs';
import { rehypeAutoLinks } from './site/autolinks.mjs';
import { linksDigest } from './site/linksDigest.mjs';
import { rehypeVideo } from './lib/video.mjs';
import { rehypeSanitize } from './lib/rehype-sanitize.mjs';
import { rehypeEmphasize } from './lib/rehype-emphasize.mjs';
import { rehypeDivider } from './lib/rehype-divider.mjs';
import { rehypeAlign } from './lib/text-align.mjs';
import { rehypeChecklistNames } from './lib/rehype-checklist-names.mjs';
import { remarkChecklists } from './lib/remark-checklist.mjs';
import { remarkListHeads } from './lib/remark-list-head.mjs';
import { remarkBlockLabels } from './lib/remark-block-label.mjs';
import { csp, joined } from './lib/csp.mjs';
import { criticalCss } from './lib/criticalCss.mjs';
import { imageLoading } from './lib/imageLoadingBuild.mjs';
import { appBuilds, appFoldersPlugin } from './lib/apps.mjs';
import { appSelf } from './site/appSelf.mjs';
import { appCss } from './site/appCss.mjs';
import { isNoindex } from './site/noindex.mjs';
import { writeMaterialShards } from './site/materialSymbols.mjs';
import { activeTheme, aliases, ssr, iconPackLicenses, STANDARD_THEME, themeIcon, themePlugin } from './site/theme.mjs';
import { licensesIntegration, siteOwners } from './lib/licenses.mjs';

const ROOT = `${process.cwd()}/`;

const PAGES = {
  '/': 'index.astro',
  '/[...slug]': '[...slug].astro',
  '/404': '404.astro',
  '/blog': 'blog/index.astro',
  '/blog/tags/[category]': 'blog/tags/[category].astro',
  '/new': 'new.astro',
  '/rss.xml': 'rss.xml.js',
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

/** @returns {import('astro').AstroIntegration} */
const pagesIntegration = () => ({
  name: 'morpheme-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      const componentsPath = (config.componentsPath || process.env.MORPHEME_COMPONENTS_PATH)?.replace(/\/$/, '');
      const pages = {
        ...PAGES,
        ...(componentsPath ? { [componentsPath]: 'components.astro' } : {}),
        ...(fs.existsSync(`${ROOT}src/live.config.ts`) ? { '/[...rest]': 'database-page.astro' } : {}),
      };
      for (const [pattern, file] of Object.entries(pages))
        injectRoute({ pattern, entrypoint: fileURLToPath(new URL(`pages/${file}`, import.meta.url)) });
    },
  },
});

const themesBuilt = () => [...new Set([activeTheme(), STANDARD_THEME])];
const CSS_TARGET = ['chrome123', 'edge123', 'firefox120', 'safari17.5'];

/** @param {string} file */
const frontMatter = (file) => fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';

/** @param {string} fm @param {string} name */
const field = (fm, name) => fm.match(new RegExp(`^${name}: *"?(.*?)"?\\s*$`, 'm'))?.[1] ?? '';
/** The .md files in a folder (none when the site has no folder of them yet). @param {string} dir */
const markdown = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')) : [];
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
        remarkPlugins: [remarkChecklists, remarkListHeads, remarkBlockLabels],
        rehypePlugins: [
          rehypeSanitize,
          rehypeEmphasize,
          rehypeChecklistNames,
          rehypeAlign,
          [rehypeResponsiveImages, { sizes: '(min-width: 800px) 720px, calc(100vw - 40px)' }],
          [rehypeAutoLinks, { digest: linksDigest() }],
          [rehypeVideo, { play: themeIcon('play_arrow-fill') }],
        ],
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
        filter: (page) => !isNoindex(new URL(page).pathname) && !elsewhere.includes(new URL(page).pathname),
      }),
      criticalCss(),
      {
        name: 'material-symbols-shards',
        hooks: { 'astro:build:done': ({ dir }) => writeMaterialShards(fileURLToPath(dir)) },
      },
      imageLoading(),
      csp({ site: joined(...siteSources()) }),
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
      plugins: [themePlugin(), appFoldersPlugin(ROOT), appSelf(), appCss()],
      resolve: { alias: aliases(), noExternal: ssr.noExternal },
      ssr,
    },
  });
}
