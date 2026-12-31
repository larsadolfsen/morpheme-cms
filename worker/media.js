import { config } from '@site/config';
import { servedFile } from '../lib/gateway/media.mjs';
import { mediaBucket } from '../lib/storage/mediaBucket.mjs';
import { SECURITY_HEADERS } from '../pages/securityHeaders.mjs';

/** Where the site keeps its files, if it names a file storage: a folder on your own computer, and the `MEDIA` binding with R2. @param {Record<string, any>} env */
export const mediaFilesOf = (env) => {
  const media = config.storage?.media;
  if (media && env.MEDIA_FILES) return env.MEDIA_FILES;
  return media === 'r2' && env.MEDIA ? mediaBucket(env.MEDIA) : null;
};

/**
 * `/media/*`: the files people upload, from the site's file storage. Nothing for an address that isn't one of them.
 *
 * @param {Request} request @param {Record<string, any>} env
 */
export async function handleMedia(request, env, files = mediaFilesOf(env)) {
  const answer = files && ['GET', 'HEAD'].includes(request.method) ? await servedFile(files, request) : null;
  for (const [name, value] of answer ? SECURITY_HEADERS : []) answer.headers.set(name, value);
  return answer;
}
