import { config } from '@site/config';

const COOKIE = 'editor_session';
const KEEP = 400 * 24 * 60 * 60;

export const sessionCookie = (token) => `${COOKIE}=${token}; Path=/api/; Max-Age=${KEEP}; HttpOnly; Secure; SameSite=Strict`;

export const noSession = () => `${COOKIE}=; Path=/api/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export function sessionToken(request) {
  const url = new URL(request.url);
  const site = request.headers.get('sec-fetch-site');
  const origin = request.headers.get('origin');
  if (site ? site !== 'same-origin' : origin && origin !== url.origin) return null;
  return request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1] ?? null;
}

const known = new Map();
const keyOf = async (token) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))].join('.');

export async function accessOf(token, ask = fetch) {
  const id = await keyOf(token);
  const was = known.get(id);
  if (was && was.until > Date.now()) return { token, read: was.read, push: was.push };
  const res = await ask(`https://api.github.com/repos/${config.repo.owner}/${config.repo.name}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': `${config.repo.name}-worker` },
  });
  if (res.status === 401) return null;
  if (!res.ok) return { token, read: false, push: false };
  const { permissions = {} } = await res.json().catch(() => ({}));
  const may = { read: permissions.pull === true, push: permissions.push === true };
  known.set(id, { ...may, until: Date.now() + 10 * 60_000 });
  return { token, ...may };
}

export async function access(request, ask = fetch) {
  const token = sessionToken(request);
  return token ? accessOf(token, ask) : null;
}

export const mayEdit = async (request) => (await access(request))?.push === true;

export async function forget(token) {
  known.delete(await keyOf(token));
}
