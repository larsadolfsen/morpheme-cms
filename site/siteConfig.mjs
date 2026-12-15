import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { detectFacts } from '../lib/siteFacts.mjs';
import { resolveSettings } from '../lib/siteSettings.mjs';

/** @type {{ config: import('./defineSite.mjs').SiteConfig }} */
export const { config } = await import(/* @vite-ignore */ pathToFileURL(join(process.cwd(), 'src/site/config.ts')).href);

export const settings = resolveSettings(config, detectFacts(process.cwd(), config.folders));
