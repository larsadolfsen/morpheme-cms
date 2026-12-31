import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequest, writeResponse } from 'astro/app/node';

const file = join(process.cwd(), 'astro.config.mjs');
const { adapter, session, cache, ...site } = (await import(`${pathToFileURL(file)}?t=${Date.now()}`)).default;
const localEnv = fileURLToPath(new URL('../lib/storage/localEnv.mjs', import.meta.url));
const localEditor = fileURLToPath(new URL('../worker/localEditor.js', import.meta.url));

/** Answers the editor's addresses, before Astro answers that they lack a trailing slash. @param {import('vite').ViteDevServer} server */
const answerEditor = (server) => () =>
  void server.middlewares.stack.unshift({
    route: '',
    async handle(req, res, next) {
      if (!req.url.startsWith('/api/')) return next();
      try {
        const { answer } = await server.ssrLoadModule(localEditor);
        const request = createRequest(req, { allowedDomains: [{ hostname: '127.0.0.1' }, { hostname: 'localhost' }] });
        await writeResponse(await answer(request), res);
      } catch (error) {
        next(error);
      }
    },
  });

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
      { name: 'morpheme-local-editor', enforce: 'post', configureServer: answerEditor },
      ...site.vite.plugins,
    ],
  },
};
