import { config } from '@site/config';
import { servedFile } from '../lib/gateway/media.mjs';
import { mediaBucket } from '../lib/storage/mediaBucket.mjs';

/** Where the site keeps its files: the `MEDIA` binding of a site that names R2. @param {Record<string, any>} env */
export const mediaFilesOf = (env) => (config.storage?.media === 'r2' && env.MEDIA ? mediaBucket(env.MEDIA) : null);

/**
 * `/media/*`: the files people upload, from the site's file storage. Nothing for an address that isn't one of them.
 *
 * @param {Request} request @param {Record<string, any>} env
 */
export const handleMedia = async (request, env, files = mediaFilesOf(env)) =>
  files && ['GET', 'HEAD'].includes(request.method) ? servedFile(files, request) : null;
