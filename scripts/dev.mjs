import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { dev } from 'astro';
import './setup.mjs';

const { port } = parseArgs({ options: { port: { type: 'string' } } }).values;
const { adapter, ...site } = (await import(pathToFileURL(join(process.cwd(), 'astro.config.mjs')).href)).default;
const localEnv = fileURLToPath(new URL('../lib/storage/localEnv.mjs', import.meta.url));

await dev({
  ...site,
  configFile: false,
  server: { ...site.server, host: '127.0.0.1', ...(port ? { port: Number(port) } : {}) },
  vite: {
    ...site.vite,
    plugins: [
      { name: 'morpheme-local-env', enforce: 'pre', resolveId: (id) => (id === 'cloudflare:workers' ? localEnv : null) },
      ...site.vite.plugins,
    ],
  },
});
