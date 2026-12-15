import { config } from './siteConfig.mjs';
import { inPreview, PREVIEW, renamedPreview } from '../lib/previewAddress.mjs';

export const NOINDEX = [...config.booking.thanks, '/editor/', ...(config.componentsPath ? [config.componentsPath] : [])];

export { PREVIEW };
export const isPreview = inPreview;
export const livePath = (path) => (isPreview(path) ? renamedPreview(path).slice(PREVIEW.length - 1) : path);
export const previewId = (path) =>
  livePath(path)
    .replace(/^\/|\/$/g, '')
    .replace(/\//g, '-');

export const isNoindex = (path) => NOINDEX.includes(path) || renamedPreview(path).startsWith(PREVIEW);
