import { cloudflareHost } from '../deploy/cloudflare.mjs';

const HOSTS = { cloudflare: cloudflareHost };

/**
 * `gateway.deploy`, filled in by the host the site's config names (docs/develop/apps.md, "The deploy contract"). `update` takes the
 * `@id` of every document whose live version changed, makes the change show, and answers `live` or `building`. `retry` sends
 * again what the host refused.
 * @param {{ provider: string } | undefined} deploy
 * @param {Parameters<typeof cloudflareHost>[0]} site
 */
export function gatewayDeploy(deploy, site) {
  const host = HOSTS[deploy?.provider]?.(site);
  return {
    /**
     * @param {string[]} ids
     * @returns {Promise<{ ok: true, value: 'live' | 'building' } | { ok: false, error: { code: 'failed', message: string } }>}
     */
    async update(ids) {
      try {
        if (!host) throw new Error('No host is named in deploy.provider in src/site/config.ts');
        return { ok: true, value: await host.update(ids) };
      } catch (error) {
        return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
      }
    },
    retry: async () => (host ? host.retry() : 0),
  };
}
