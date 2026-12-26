import { timingSafeEqual } from 'node:crypto';

const COOKIE = 'demo_write';
const KEEP = 8 * 60 * 60;
const LOGIN = '/demo/write-login';
const WRITER = { kind: 'account', id: 'demo' };
const encoder = new TextEncoder();

const hmac = async (key, text) => {
  const imported = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', imported, encoder.encode(text)));
};
const signingKey = (secret) => hmac(encoder.encode(secret), 'morpheme-demo-write-session-v1');
const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const hex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const tokenFor = async (secret, expires) => `${expires}.${hex(await hmac(await signingKey(secret), String(expires)))}`;

async function signedIn(request, secret, now) {
  const token = request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1];
  const expires = Number(token?.split('.')[0]);
  if (!token || !Number.isFinite(expires) || expires < now) return false;
  return same(encoder.encode(token), encoder.encode(await tokenFor(secret, expires)));
}

const page = (note = '') =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Demo editing</title><form method="post" action="${LOGIN}"><p>${note}</p><label>Key <input name="key" type="password" autocomplete="off" required></label> <button>Sign in</button></form>`,
    { status: note ? 401 : 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  );

/**
 * @param {{ handleContent: Function, now?: () => number }} parts
 * @returns {(request: Request, env: Record<string, any>, ctx: any) => Promise<Response | null>}
 */
export function demoWrite({ handleContent, now = Date.now }) {
  return async (request, env, ctx) => {
    const secret = env.DEMO_WRITE_KEY;
    if (typeof secret !== 'string' || secret.length === 0) return null;
    const { pathname } = new URL(request.url);
    if (pathname === LOGIN) {
      if (request.method === 'GET') return page();
      if (request.method !== 'POST') return new Response(null, { status: 405 });
      if (!['same-origin', 'none'].includes(request.headers.get('sec-fetch-site') ?? 'same-origin'))
        return new Response(null, { status: 403 });
      const sent = String((await request.formData().catch(() => new FormData())).get('key') ?? '');
      const key = await signingKey(secret);
      if (!same(await hmac(key, sent), await hmac(key, secret))) return page('That key is not right.');
      const expires = now() + KEEP * 1000;
      return new Response(null, {
        status: 303,
        headers: {
          location: '/editor/',
          'set-cookie': `${COOKIE}=${await tokenFor(secret, expires)}; Path=/api/content/; Max-Age=${KEEP}; HttpOnly; Secure; SameSite=Strict`,
          'cache-control': 'no-store',
        },
      });
    }
    if (!pathname.startsWith('/api/content/') || !(await signedIn(request, secret, now()))) return null;
    if (request.headers.get('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin')
      return new Response(null, { status: 403 });
    const takes = pathname === '/api/content/upload' ? 'multipart/form-data' : 'application/json';
    if (request.method === 'POST' && !request.headers.get('content-type')?.startsWith(takes)) return new Response(null, { status: 415 });
    return handleContent(request, env, ctx, { mayEdit: async () => ({ push: true }), writer: WRITER });
  };
}
