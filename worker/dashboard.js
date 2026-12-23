import { validDashboard } from '../src/editor/data/dashboard/dashboard.mjs';
import { json } from './not-found.js';
import { access } from './session.js';

const MAX_BYTES = 16 * 1024;

export async function userId(token, ask) {
  let res;
  try {
    res = await ask('https://api.github.com/user', {
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'morpheme-worker' },
    });
  } catch {
    return json({ error: 'github' }, 502);
  }
  if (res.status === 401) return json({ error: 'unauthorized' }, 401);
  const { id } = res.ok ? await res.json().catch(() => ({})) : {};
  return Number.isSafeInteger(id) ? id : json({ error: 'github' }, 502);
}

export async function handleDashboard(request, env, ask = fetch) {
  const auth = await access(request, ask);
  if (!auth) return json({ error: 'unauthorized' }, 401);
  if (auth.push !== true) return json({ error: 'forbidden' }, 403);
  if (request.method !== 'GET' && request.method !== 'PUT') return json({ error: 'method' }, 405);
  if (!env.NOT_FOUND) return json({ error: 'no-storage' }, 503);

  const id = await userId(auth.token, ask);
  if (id instanceof Response) return id;
  const key = `dashboard:${id}`;

  if (request.method === 'GET') {
    const stored = await env.NOT_FOUND.get(key, 'json');
    return json({ dashboard: validDashboard(stored) });
  }

  const length = Number(request.headers.get('content-length'));
  if (length > MAX_BYTES) return json({ error: 'too-big' }, 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BYTES) return json({ error: 'too-big' }, 413);
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {}
  const clean = validDashboard(body);
  if (!clean) return json({ error: 'invalid' }, 400);
  await env.NOT_FOUND.put(key, JSON.stringify(clean));
  return new Response(null, { status: 204 });
}
