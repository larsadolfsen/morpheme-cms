import { env } from 'cloudflare:workers';
import { handleContent, runPageTasks } from './editor-content.js';
import { handleGitHub } from './editor-github.js';
import { folderFiles } from './folderFiles.js';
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
 * `.morpheme/` and in the files of the site's folder. Only the site itself, open on this computer, gets an answer. An address the
 * editor doesn't need gets `null`.
 * @param {string} root the site's folder
 * @returns {(request: Request) => Promise<Response | null>}
 */
export function localEditor(root) {
  const files = folderFiles(root, PERSON);
  return async (request) => {
    const { pathname } = new URL(request.url);
    const [, area] = /^\/api\/(github|content|autosave)(?:\/|$)/.exec(pathname) ?? [];
    if (!area && !NOT_KEPT.includes(pathname)) return null;
    if (!THIS_COMPUTER.test(request.headers.get('host') ?? '') || !isOwnRequest(request)) return json({ error: 'forbidden' }, 403);
    if (area === 'github') return handleGitHub(request, env, ctx, { token: 'local', files, may });
    if (area === 'content')
      return handleContent(request, env, ctx, {
        mayEdit: async () => may,
        files: null,
        repository: pageRepository(env, ctx, 'local', files),
        writer: { kind: 'account', id: PERSON },
      });
    return area === 'autosave' ? json({ error: 'off' }, 409) : json({ error: 'no-storage' }, 503);
  };
}

export const answer = localEditor(process.cwd());

/** Publishes and unpublishes the pages whose time has come, as the site's Worker does each minute. */
export const publishScheduled = () => runPageTasks(env);
