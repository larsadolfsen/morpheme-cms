import code from '../apps/host-check/worker.js?raw';
import oldAddresses from '../data/old-addresses.json';
import apps from '../data/apps.json';
import contact from '../data/contact.json';
import moved from '../data/redirects.json';
import standard from '../data/standard-pages.json';
import entry from '../sandbox/entry.js?raw';
import gatewayCode from '../sandbox/gateway.js?raw';
import { sandboxed } from '../sandbox/sandboxed.js';
import { appWorkers as workers } from '../../worker/apps.js';

export * from '../../worker/apps.js';

const plain = workers['host-check'];
const inSandbox = sandboxed({
  load: async () => {
    const [{ newQuickJSWASMModule, newVariant, RELEASE_SYNC }, { default: init }] = await Promise.all([
      import('quickjs-emscripten'),
      import('../../node_modules/@jitl/quickjs-wasmfile-release-sync/dist/emscripten-module.wasm?init'),
    ]);
    return new Promise((resolve, reject) => {
      const instantiateWasm = (imports, done) => void init(imports).then(done).catch(reject);
      newQuickJSWASMModule(newVariant(RELEASE_SYNC, { emscriptenModule: { instantiateWasm } })).then(resolve, reject);
    });
  },
  code,
  entry,
  gatewayCode,
});

export const appWorkers = {
  ...workers,
  'host-check': {
    fetch: (request, context) =>
      (/^\/api\/host-check\/sandbox\/?$/.test(new URL(request.url).pathname) ? inSandbox : plain).fetch(request, context),
  },
};
export { apps, contact, moved, oldAddresses, standard };
