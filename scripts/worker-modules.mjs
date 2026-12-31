import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

const ROOT = `${process.cwd()}/`;

export const CHECK_REPOSITORY = { owner: 'owner', name: 'site' };

/** The modules named (files in packages/editor/worker/), in that order. @param {...string} names */
export async function workerModules(...names) {
  const { experimental_readRawConfig } = await import('wrangler');
  const { alias = {} } = experimental_readRawConfig({ config: join(ROOT, 'wrangler.jsonc') }).rawConfig;
  const dir = mkdtempSync(join(tmpdir(), 'worker-modules-'));
  const outfile = join(dir, 'worker.mjs');
  const config = join(dir, 'config.mjs');
  const own = alias['@site/config'] && existsSync(join(ROOT, alias['@site/config']));
  writeFileSync(
    config,
    own
      ? `import { config as own } from ${JSON.stringify(join(ROOT, alias['@site/config']))}; export const config = { ...own, repo: { ...own.repo, ...${JSON.stringify(CHECK_REPOSITORY)} } };`
      : `export const config = { locale: 'en', repo: { ...${JSON.stringify(CHECK_REPOSITORY)}, branch: 'main' }, colors: 'src/data/colors.json', reserved: [], redirects: 'src/data/redirects.json', siteRedirects: { rules: 'public/_redirects', map: 'src/data/old-addresses.json' }, cookieList: 'src/data/cookie-list', fileRecords: 'src/data/files', deploy: { provider: 'cloudflare' }, storage: { media: 'r2' } };`,
  );
  const data = existsSync(join(ROOT, 'src/data/colors.json'))
    ? join(ROOT, 'src/data')
    : fileURLToPath(new URL('../demo/src/data', import.meta.url));
  await build({
    stdin: {
      contents: names
        .map((name, i) => `export * as m${i} from ${JSON.stringify(fileURLToPath(new URL(`../worker/${name}`, import.meta.url)))};`)
        .join('\n'),
      resolveDir: ROOT,
      loader: 'js',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    alias: {
      ...Object.fromEntries(Object.entries(alias).map(([from, to]) => [from, join(ROOT, to)])),
      '@site/config': config,
      '@data': data,
    },
    plugins: [
      {
        name: 'running-version',
        setup(b) {
          const running = process.env.MORPHEME_CHECK_RUNNING;
          const file = fileURLToPath(new URL('../package.json', import.meta.url));
          if (running)
            b.onLoad({ filter: /package\.json$/ }, (args) =>
              args.path === file
                ? { contents: JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), version: running }), loader: 'json' }
                : undefined,
            );
        },
      },
      {
        name: 'vite-suffixes',
        setup(b) {
          b.onResolve({ filter: /\?init$/ }, ({ path }) => ({ path, external: true }));
          b.onResolve({ filter: /\?raw$/ }, ({ path, resolveDir }) => ({ path: join(resolveDir, path.slice(0, -4)), namespace: 'raw' }));
          b.onLoad({ filter: /.*/, namespace: 'raw' }, ({ path }) => ({ contents: readFileSync(path, 'utf8'), loader: 'text' }));
        },
      },
      {
        name: 'cookie-files',
        setup(b) {
          b.onLoad({ filter: /[\\/]worker[\\/]cookie-files\.js$/ }, () => ({
            contents: 'export const cookieFiles = () => globalThis.moCookieFiles ?? {};',
            loader: 'js',
          }));
        },
      },
      {
        name: 'promotion-blocks',
        setup(b) {
          b.onLoad({ filter: /[\\/]src[\\/]standard[\\/]promotionBlock\.ts$/ }, () => ({
            contents: 'export const promotionBlock = async () => undefined;',
            loader: 'js',
          }));
        },
      },
      {
        name: 'cloudflare-workers-stub',
        setup(b) {
          b.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'cloudflare:workers', namespace: 'stub' }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const env = {};', loader: 'js' }));
        },
      },
    ],
    logLevel: 'silent',
  });
  const bundle = await import(pathToFileURL(outfile).href);
  return names.map((_, i) => bundle[`m${i}`]);
}
