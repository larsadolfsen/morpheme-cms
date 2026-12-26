import { gateway } from '@morphemecms/cms/gateway';
import { runOnce } from '@morphemecms/cms/lib/sandbox/quickjs.mjs';

export const LIMITS = { ms: 30_000, interrupts: 100, memoryMb: 32, outputKb: 1024 };

const OPERATIONS = { api: ['fetch'], storage: ['get', 'list', 'save'] };

function call(contract, operation, args) {
  if (!Object.hasOwn(OPERATIONS, contract) || !OPERATIONS[contract].includes(operation)) throw new Error('The sandbox has no such call.');
  return gateway[contract][operation](...args);
}

/**
 * An app's server code that runs in QuickJS, with the same `fetch(request, context)` as an app outside it.
 * @param {{ load: () => Promise<import('quickjs-emscripten').QuickJSWASMModule>, code: string, entry: string, gatewayCode: string }} parts
 */
export function sandboxed({ load, code, entry, gatewayCode }) {
  let loading;
  const sources = { '#app': code, '@morphemecms/cms/gateway': gatewayCode };
  return {
    async fetch(request, context) {
      const quickjs = (loading ??= load());
      const retire = () => {
        if (loading === quickjs) loading = undefined;
      };
      const module = await quickjs.catch((error) => {
        retire();
        throw error;
      });
      const { url, method, headers } = request;
      const input = { url, method, headers: Object.fromEntries(headers) };
      const helpers = {
        gateway: call,
        mayEdit: () => context.mayEdit(),
        mcp: (tool, args) => context.mcp.call(tool, args),
        notify: (message) => context.notify(message),
      };
      const result = await runOnce(module, entry, input, helpers, LIMITS, retire, sources);
      if (!result.ok) throw new Error(`${result.error}: ${result.message}`);
      for (const message of result.value.failed) context.waitUntil(Promise.reject(new Error(message)));
      return new Response(result.value.body, result.value);
    },
  };
}
