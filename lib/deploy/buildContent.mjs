import { existsSync } from 'node:fs';
import { askFile, copyContent } from '../storage/contentCopy.mjs';
import { buildFile, siteFile } from '../storage/site.mjs';
import { LAST_CHANGE } from './cloudflareBuilds.mjs';

/**
 * The content a build draws its pages from, copied to the site's folder: a build that is going to be deployed (`morpheme ci-build`,
 * or any build on the host) reads the site's live database, and any other build the one on this computer.
 * @param {{ provider: string }} deploy @param {string} site @param {NodeJS.ProcessEnv} [env]
 * @returns {Promise<{ live: boolean, setUp: boolean, change?: string }>} which one it read, whether that one is set up, and the
 * change that waits for this build
 */
export async function contentForBuild(deploy, site, env = process.env) {
  const host = deploy.provider === 'cloudflare' ? await import('./cloudflareContent.mjs') : undefined;
  const live = Boolean(env.MORPHEME_LIVE_CONTENT || host?.buildsHere(env));
  const local = siteFile(site);
  try {
    if (live && !host) throw new Error('No host is named in deploy.provider in src/site/config.ts');
    const ask = live ? host.askD1(site, env) : existsSync(local) ? askFile(local) : async () => null;
    const waiting = await copyContent(ask, buildFile(site), LAST_CHANGE);
    return { live, setUp: Boolean(waiting), change: waiting?.[0]?.id };
  } catch (error) {
    throw new Error(`The site's database could not be read, so the site is not built: ${error.message}`, { cause: error });
  }
}
