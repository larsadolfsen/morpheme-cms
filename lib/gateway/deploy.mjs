import { cloudflareHost } from '../deploy/cloudflare.mjs';

/**
 * @param {{ provider: string, pages?: 'cached' | 'html' } | undefined} deploy
 * @param {Parameters<typeof cloudflareHost>[1]} site
 */
export function gatewayDeploy(deploy, site) {
  const host = deploy?.provider === 'cloudflare' ? cloudflareHost(deploy, site) : undefined;
  return {
    /**
     * @param {string[]} ids
     * @returns {Promise<{ ok: true, value: 'live' | 'building' } | { ok: false, error: import('./storage.mjs').GatewayError }>}
     */
    async update(ids) {
      try {
        if (!host) throw new Error('No host is named in deploy.provider in src/site/config.ts');
        return { ok: true, value: await host.update(ids) };
      } catch (error) {
        return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
      }
    },
    retry: async () => void (await host?.retry()),
  };
}
