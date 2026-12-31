import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const file = join(process.cwd(), 'astro.config.mjs');
const { adapter, session, cache, ...site } = (await import(`${pathToFileURL(file)}?t=${Date.now()}`)).default;
const localEnv = fileURLToPath(new URL('../lib/storage/localEnv.mjs', import.meta.url));

export default {
  ...site,
  integrations: [
    ...site.integrations,
    { name: 'morpheme-dev', hooks: { 'astro:config:setup': ({ addWatchFile }) => addWatchFile(pathToFileURL(file)) } },
  ],
  vite: {
    ...site.vite,
    plugins: [
      { name: 'morpheme-local-env', enforce: 'pre', resolveId: (id) => (id === 'cloudflare:workers' ? localEnv : null) },
      ...site.vite.plugins,
    ],
  },
};
