import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequest, writeResponse } from 'astro/app/node';

const file = join(process.cwd(), 'astro.config.mjs');
const { adapter, session, cache, ...site } = (await import(`${pathToFileURL(file)}?t=${Date.now()}`)).default;
const localEnv = fileURLToPath(new URL('../lib/storage/localEnv.mjs', import.meta.url));
const localEditor = fileURLToPath(new URL('../worker/localEditor.js', import.meta.url));

/**
 * Answers the addresses of the editor and of uploaded files, before Astro answers that they lack a trailing slash, and publishes
 * the pages whose time has come.
 * @param {import('vite').ViteDevServer} server
 */
const answerEditor = (server) => () => {
  let nextRun = 0;
  const load = () => server.ssrLoadModule(localEditor);
  const publishScheduled = async () => {
    if (Date.now() < nextRun) return;
    nextRun = Date.now() + 60_000;
    await load()
      .then((editor) => editor.publishScheduled())
      .catch(console.error);
  };
  server.middlewares.stack.unshift({
    route: '',
    async handle(req, res, next) {
      try {
        await publishScheduled();
        if (!/^\/(api|media)\//.test(req.url)) return next();
        const { answer } = await load();
        const response = await answer(createRequest(req, { allowedDomains: [{ hostname: '127.0.0.1' }, { hostname: 'localhost' }] }));
        if (!response) return next();
        await writeResponse(response, res);
      } catch (error) {
        next(error);
      }
    },
  });
};

export default {
  ...site,
  integrations: [
    ...site.integrations,
    { name: 'morpheme-dev', hooks: { 'astro:config:setup': ({ addWatchFile }) => addWatchFile(pathToFileURL(file)) } },
  ],
  vite: {
    ...site.vite,
    server: { ...site.vite.server, cors: false },
    plugins: [
      { name: 'morpheme-local-env', enforce: 'pre', resolveId: (id) => (id === 'cloudflare:workers' ? localEnv : null) },
      { name: 'morpheme-local-editor', enforce: 'post', configureServer: answerEditor },
      ...site.vite.plugins,
    ],
  },
};
