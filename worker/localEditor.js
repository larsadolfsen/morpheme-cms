import { join } from 'node:path';
import { env } from 'cloudflare:workers';
import { MEDIA_FOLDER } from '../lib/gateway/media.mjs';
import { mediaFolder } from '../lib/storage/mediaFolder.mjs';
import { handleContent, runPageTasks } from './editor-content.js';
import { handleGitHub } from './editor-github.js';
import { folderFiles } from './folderFiles.js';
import { handleMedia } from './media.js';
import { json } from './not-found.js';
import { pageRepository } from './pageRepository.js';
import { isOwnRequest } from './session.js';

const PERSON = process.env.USER || process.env.USERNAME || 'local';
const THIS_COMPUTER = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const may = { read: true, push: true };
const NOT_KEPT = ['/api/dashboard', '/api/settings', '/api/not-found', '/api/consent'];
const ctx = { waitUntil: (promise) => void promise.catch(console.error) };

/**
 * The part of the site's Worker the editor needs under `morpheme dev`: it opens without sign-in, and saves in the database in
 * `.morpheme/` and in the files of the site's folder. Uploaded files are kept in `.morpheme/media/` and open at `/media/`. Only this
 * computer gets an answer, and only the site itself may use the editor. An address that is neither the editor's nor a file's gets `null`.
 * @param {string} root the site's folder @param {Record<string, any>} [bindings] the site's database
 * @returns {{ answer: (request: Request) => Promise<Response | null>, publishScheduled: () => Promise<void> }}
 */
export function localEditor(root, bindings = env) {
  const files = folderFiles(root, PERSON);
  const site = { ...bindings, SITE_FILES: files, MEDIA_FILES: mediaFolder(join(root, '.morpheme/media')) };
  return {
    async answer(request) {
      const { pathname } = new URL(request.url);
      const [, area] = /^\/api\/(github|content|autosave)(?:\/|$)/.exec(pathname) ?? [];
      const isMedia = pathname.startsWith(MEDIA_FOLDER);
      if (!area && !isMedia && !NOT_KEPT.includes(pathname)) return null;
      const isHere = THIS_COMPUTER.test(request.headers.get('host') ?? '');
      if (!isHere || !(isMedia || isOwnRequest(request))) return json({ error: 'forbidden' }, 403);
      if (isMedia) return handleMedia(request, site);
      if (area === 'github') return handleGitHub(request, site, ctx, { files, may });
      if (area === 'content')
        return handleContent(request, site, ctx, {
          mayEdit: async () => may,
          repository: pageRepository(site, ctx, null, files),
          writer: { kind: 'account', id: PERSON },
        });
      return area === 'autosave' ? json({ error: 'off' }, 409) : json({ error: 'no-storage' }, 503);
    },
    publishScheduled: () => runPageTasks(site),
  };
}

export const { answer, publishScheduled } = localEditor(process.cwd());
