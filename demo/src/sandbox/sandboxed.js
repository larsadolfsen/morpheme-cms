import { gateway } from '@morphemecms/cms/gateway';
import { runOnce } from '@morphemecms/cms/lib/sandbox/quickjs.mjs';

export const LIMITS = { ms: 30_000, interrupts: 100, memoryMb: 32, outputKb: 1024 };

/**
 * An app's server code that runs in QuickJS, with the same `fetch(request, context)` as an app outside it.
 * @param {{ load: () => Promise<import('quickjs-emscripten').QuickJSWASMModule>, code: string, entry: string, gatewayCode: string }} parts
 */
export function sandboxed({ load, code, entry, gatewayCode }) {
  let loading;
  const sources = { app: code, '@morphemecms/cms/gateway': gatewayCode };
  return {
    async fetch(request, context) {
      const quickjs = (loading ??= load());
      const { url, method, headers } = request;
      const input = { url, method, headers: Object.fromEntries(headers) };
      const helpers = {
        gateway: (contract, operation, args) => gateway[contract][operation](...args),
        mayEdit: () => context.mayEdit(),
        mcp: (tool, args) => context.mcp.call(tool, args),
        notify: (message) => context.notify(message),
      };
      const retire = () => {
        if (loading === quickjs) loading = undefined;
      };
      const result = await runOnce(await quickjs, entry, input, helpers, LIMITS, retire, sources);
      if (!result.ok) throw new Error(`${result.error}: ${result.message}`);
      return new Response(result.value.body, result.value);
    },
  };
}
