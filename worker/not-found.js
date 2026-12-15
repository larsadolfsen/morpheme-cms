import { mayEdit } from './session.js';

const PREFIX = '404:';
const KEEP = 90 * 24 * 60 * 60;
const PAGE = /(^|\/)[^./]*$/;
const SKIP = /^\/(editor|oauth|api|cdn-cgi|\.well-known|wp-admin|wp-includes|wp-json)(\/|$)/i;
const ROBOT = /bot|crawl|spider|slurp|headless|python|curl|wget|scan|http/i;

export function isVisit(request, url) {
  const agent = request.headers.get('user-agent') ?? '';
  return (
    request.method === 'GET' &&
    url.pathname.length <= 300 &&
    PAGE.test(url.pathname) &&
    !SKIP.test(url.pathname) &&
    agent.includes('Mozilla') &&
    !ROBOT.test(agent.replace(/^Mozilla\/[\d.]+ /, '')) &&
    (request.headers.get('accept') ?? '').includes('text/html')
  );
}

export async function recordNotFound(request, url, env) {
  if (!env.NOT_FOUND) return;
  try {
    const key = PREFIX + addressOf(url.pathname);
    const { metadata: was } = await env.NOT_FOUND.getWithMetadata(key);
    const now = new Date().toISOString();
    const metadata = { n: (was?.n ?? 0) + 1, first: was?.first ?? now, last: now, from: cameFrom(request, url) || was?.from || '' };
    await env.NOT_FOUND.put(key, '', { metadata, expirationTtl: KEEP });
  } catch {}
}

function addressOf(pathname) {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {}
  return path.endsWith('/') ? path : `${path}/`;
}

function cameFrom(request, url) {
  try {
    const from = new URL(request.headers.get('referer') ?? '');
    if (from.host === url.host) return from.pathname.slice(0, 200);
    return from.hostname.replace(/^www\./, '').slice(0, 200);
  } catch {
    return '';
  }
}

export async function handleNotFound(request, env) {
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.NOT_FOUND) return json({ error: 'unavailable' }, 503);
  if (request.method === 'GET') return json({ entries: await entries(env.NOT_FOUND) });
  if (request.method === 'DELETE') {
    const body = await request.json().catch(() => ({}));
    const paths = Array.isArray(body.paths) ? body.paths.filter((p) => typeof p === 'string').slice(0, 100) : [];
    await Promise.all(paths.map((p) => env.NOT_FOUND.delete(PREFIX + p)));
    return json({ deleted: paths.length });
  }
  return json({ error: 'method' }, 405);
}

async function entries(kv) {
  const all = [];
  let cursor;
  for (let i = 0; i < 5; i++) {
    const page = await kv.list({ prefix: PREFIX, cursor });
    for (const { name, metadata } of page.keys)
      if (metadata)
        all.push({ path: name.slice(PREFIX.length), count: metadata.n, first: metadata.first, last: metadata.last, from: metadata.from });
    if (page.list_complete) break;
    cursor = page.cursor;
  }
  return all.sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
