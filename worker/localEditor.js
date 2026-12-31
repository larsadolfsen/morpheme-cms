import { env } from 'cloudflare:workers';
import { handleContent } from './editor-content.js';
import { handleGitHub } from './editor-github.js';
import { folderFiles } from './folderFiles.js';
import { json } from './not-found.js';
import { pageRepository } from './pageRepository.js';
import { isOwnRequest } from './session.js';

const PERSON = process.env.USER || process.env.USERNAME || 'local';
const THIS_COMPUTER = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const may = { read: true, push: true };
const ctx = { waitUntil: (promise) => void promise.catch(console.error) };

/**
 * The part of the site's Worker the editor needs under `morpheme dev`: it opens without sign-in, and saves in the database in
 * `.morpheme/` and in the files of the site's folder. Only the site itself, open on this computer, gets an answer.
 * @param {string} root the site's folder
 * @returns {(request: Request) => Promise<Response>}
 */
export function localEditor(root) {
  const files = folderFiles(root, PERSON);
  return async (request) => {
    const { pathname } = new URL(request.url);
    if (!THIS_COMPUTER.test(request.headers.get('host') ?? '') || !isOwnRequest(request)) return json({ error: 'forbidden' }, 403);
    if (pathname.startsWith('/api/github/')) return handleGitHub(request, env, ctx, { token: 'local', files, may });
    if (pathname.startsWith('/api/content/'))
      return handleContent(request, env, ctx, {
        mayEdit: async () => may,
        files: null,
        repository: pageRepository(env, ctx, 'local', files),
        writer: { kind: 'account', id: PERSON },
      });
    if (pathname === '/api/dashboard' || pathname === '/api/settings') return json({ error: 'no-storage' }, 503);
    if (pathname.startsWith('/api/autosave')) return json({ error: 'off' }, 409);
    return json({ error: 'not found' }, 404);
  };
}

export const answer = localEditor(process.cwd());
