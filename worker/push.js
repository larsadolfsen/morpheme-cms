import { config } from '@site/config';
import { contact } from '@site/worker';
import { json } from './not-found.js';
import { mayEdit } from './session.js';
import { giveUpAfter } from '../lib/build-settings.mjs';

const VAPID = 'vapid';
const DEVICE = 'device:';
const WAIT = 'wait:';
const WAITING = 'waiting';
const LONGEST = giveUpAfter(false);
const KEEP = 180 * 24 * 60 * 60;
const TTL = 24 * 60 * 60;

const encoder = new TextEncoder();

function b64url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(text) {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

const concat = (...parts) => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) all.set(p, (at += p.length) - p.length);
  return all;
};

async function idOf(endpoint) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(endpoint)));
  return b64url(hash.slice(0, 16));
}

async function vapidOf(kv) {
  const kept = await kv.get(VAPID, 'json');
  if (kept) return kept;
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  await kv.put(VAPID, JSON.stringify(jwk));
  return jwk;
}

const publicKeyOf = (jwk) => b64url(concat(new Uint8Array([4]), fromB64url(jwk.x), fromB64url(jwk.y)));

async function vapidHeader(jwk, endpoint) {
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = (o) => b64url(encoder.encode(JSON.stringify(o)));
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60, sub: `https://${config.domain}` };
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part(claims)}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, encoder.encode(unsigned));
  return `vapid t=${unsigned}.${b64url(new Uint8Array(signature))}, k=${publicKeyOf(jwk)}`;
}

async function hkdf(salt, ikm, info, bytes) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8));
}

export async function encrypt(payload, { p256dh, auth }, { salt = crypto.getRandomValues(new Uint8Array(16)), pair } = {}) {
  const device = fromB64url(p256dh);
  const own = pair ?? (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']));
  const ownPublic = new Uint8Array(await crypto.subtle.exportKey('raw', own.publicKey));
  const deviceKey = await crypto.subtle.importKey('raw', device, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: deviceKey }, own.privateKey, 256));
  const ikm = await hkdf(fromB64url(auth), shared, concat(encoder.encode('WebPush: info\0'), device, ownPublic), 32);
  const cek = await hkdf(salt, ikm, encoder.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, encoder.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plain = concat(encoder.encode(payload), new Uint8Array([2]));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, plain));
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, 4096);
  return concat(salt, size, new Uint8Array([ownPublic.length]), ownPublic, sealed);
}

async function send(env, id, device, message) {
  const { endpoint, keys } = device.subscription;
  try {
    const jwk = await vapidOf(env.PUSH);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        authorization: await vapidHeader(jwk, endpoint),
        'content-encoding': 'aes128gcm',
        'content-type': 'application/octet-stream',
        ttl: String(TTL),
        urgency: 'normal',
      },
      body: await encrypt(JSON.stringify({ title: contact.name, ...message }), keys),
    });
    if (res.status === 404 || res.status === 410) await env.PUSH.delete(DEVICE + id);
    else if (!res.ok) console.error(`The notification could not be sent: ${res.status} ${(await res.text()).slice(0, 200)}`);
  } catch (e) {
    console.error(`The notification could not be sent: ${e?.message ?? e}`);
  }
}

async function devices(kv) {
  const all = [];
  let cursor;
  for (let i = 0; i < 5; i++) {
    const page = await kv.list({ prefix: DEVICE, cursor });
    all.push(...page.keys.map((k) => k.name.slice(DEVICE.length)));
    if (page.list_complete) break;
    cursor = page.cursor;
  }
  const kept = await Promise.all(all.map((id) => kv.get(DEVICE + id, 'json')));
  return all.map((id, i) => ({ id, device: kept[i] })).filter((d) => d.device?.subscription);
}

export async function notifyAll(env, { type, id, text, error, to }, texts = {}) {
  if (!env.PUSH) return;
  for (const { id: device, device: d } of await devices(env.PUSH)) {
    if (d.off?.includes(type)) continue;
    await send(env, device, d, { body: texts[d.locale]?.[text] ?? text, error: !!error, to, tag: `${type}:${id}` });
  }
}

async function builtOf(env) {
  try {
    const res = await env.ASSETS.fetch(new Request('https://assets.local/editor/version.json'));
    return res.ok ? await res.json() : {};
  } catch {
    return {};
  }
}

async function includes(env, build, commit) {
  if (build === commit) return true;
  if (!env.GITHUB_PUBLISH_TOKEN) return false;
  const { owner, name } = config.repo;
  const res = await fetch(`https://api.github.com/repos/${owner}/${name}/compare/${commit}...${build}`, {
    headers: { authorization: `Bearer ${env.GITHUB_PUBLISH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': `${name}-worker` },
  });
  if (!res.ok) return false;
  const { status } = await res.json().catch(() => ({}));
  return status === 'ahead' || status === 'identical';
}

export async function waitForBuilds(env, now = Date.now()) {
  if (!env.PUSH) return;
  const until = Number(await env.PUSH.get(WAITING));
  if (!until || now > until) return;
  const { keys } = await env.PUSH.list({ prefix: WAIT });
  if (!keys.length) return;
  const built = await builtOf(env);
  const builtAt = Date.parse(built.builtAt ?? '');
  for (const { name, metadata: wait } of keys) {
    if (!wait) continue;
    const at = Date.parse(wait.at);
    const online = !!built.commit && builtAt >= at && (await includes(env, built.commit, wait.commit).catch(() => false));
    const late = now - at > giveUpAfter(built.paidBuilds === true);
    if (!online && !late) continue;
    await env.PUSH.delete(name);
    const device = await env.PUSH.get(DEVICE + wait.device, 'json');
    if (!device?.subscription || device.off?.includes('site') || (!online && !built.commit)) continue;
    await send(env, wait.device, device, { body: online ? wait.text : wait.failText, error: !online, to: wait.to, tag: 'site' });
  }
}

const text = (value, max = 300) => (typeof value === 'string' ? value.slice(0, max) : '');
export const isRoute = (to) => typeof to === 'string' && /^[\w\-/\u00e6\u00f8\u00e5\u00c6\u00d8\u00c5]{1,200}$/.test(to);

const PUSH_SERVICE =
  /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+(\.[\w-]+)*\.push\.apple\.com|[\w-]+(\.[\w-]+)*\.notify\.windows\.com)\//;

function subscriptionOf(value) {
  const { endpoint, keys } = value ?? {};
  if (typeof endpoint !== 'string' || !PUSH_SERVICE.test(endpoint) || endpoint.length > 1000) return null;
  if (typeof keys?.p256dh !== 'string' || typeof keys?.auth !== 'string') return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}

export async function handlePush(request, env) {
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.PUSH) return json({ error: 'unavailable' }, 503);
  const wait = new URL(request.url).pathname.replace(/\/$/, '') === '/api/push/wait';
  if (request.method === 'GET' && !wait) return json({ key: publicKeyOf(await vapidOf(env.PUSH)) });
  const body = await request.json().catch(() => ({}));
  const endpoint = body.endpoint ?? body.subscription?.endpoint;
  if (typeof endpoint !== 'string' || !endpoint) return json({ error: 'endpoint' }, 400);
  const id = await idOf(endpoint);

  if (wait && request.method === 'PUT') {
    if (typeof body.commit !== 'string' || !/^[0-9a-f]{40}$/.test(body.commit)) return json({ error: 'commit' }, 400);
    const at = new Date().toISOString();
    const metadata = { commit: body.commit, device: id, text: text(body.text), failText: text(body.failText), at };
    if (isRoute(body.to)) metadata.to = body.to;
    await env.PUSH.put(WAIT + id, '', { metadata, expirationTtl: (2 * LONGEST) / 1000 });
    await env.PUSH.put(WAITING, String(Date.now() + LONGEST + 2 * 60_000));
    return json({ ok: true });
  }
  if (wait && request.method === 'DELETE') {
    await env.PUSH.delete(WAIT + id);
    return json({ ok: true });
  }
  if (wait) return json({ error: 'method' }, 405);

  if (request.method === 'PUT') {
    const subscription = subscriptionOf(body.subscription);
    if (!subscription) return json({ error: 'subscription' }, 400);
    const off = Array.isArray(body.off)
      ? body.off
          .filter((t) => typeof t === 'string')
          .slice(0, 100)
          .map((t) => text(t, 100))
      : [];
    const device = { subscription, off, locale: text(body.locale, 20), at: new Date().toISOString() };
    await env.PUSH.put(DEVICE + id, JSON.stringify(device), { expirationTtl: KEEP });
    return json({ ok: true });
  }
  if (request.method === 'DELETE') {
    await Promise.all([env.PUSH.delete(DEVICE + id), env.PUSH.delete(WAIT + id)]);
    return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
}
