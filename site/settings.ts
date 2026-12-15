import facts from 'virtual:site-facts';
import { config } from '@site/config';
import { resolveSettings } from '../lib/siteSettings.mjs';

export const settings = resolveSettings(config, facts);
