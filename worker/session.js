import { config } from '@site/config';

const COOKIE = 'editor_session';
const KEEP = 7 * 24 * 60 * 60;

export const sessionCookie = (token) => `${COOKIE}=${token}; Path=/api/; Max-Age=${KEEP}; HttpOnly; Secure; SameSite=Strict`;

export const noSession = () => `${COOKIE}=; Path=/api/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

/** Whether the site itself asks, and not another website open in the same browser. @param {Request} request */
export function isOwnRequest(request) {
  const site = request.headers.get('sec-fetch-site');
  const origin = request.headers.get('origin');
  return site ? site === 'same-origin' : !origin || origin === new URL(request.url).origin;
}

export function sessionToken(request) {
  if (!isOwnRequest(request)) return null;
  return request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1] ?? null;
}

const known = new Map();
const keyOf = async (token) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)))].join('.');

/** The GitHub name of the person signed in, or `null` when GitHub doesn't say it in time. */
async function loginOf(headers, ask) {
  try {
    const res = await ask('https://api.github.com/user', { headers, signal: AbortSignal.timeout(5000) });
    const { login } = res.ok ? await res.json() : {};
    return typeof login === 'string' && login ? login : null;
  } catch {
    return null;
  }
}

export const hasExampleRepository = () => config.repo.owner === 'me';

export async function accessOf(token, ask = fetch) {
  if (hasExampleRepository()) return { token, read: false, push: false };
  const id = await keyOf(token);
  const was = known.get(id);
  if (was && was.until > Date.now()) return { token, ...was.may };
  const headers = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': `${config.repo.name}-worker` };
  const [res, login] = await Promise.all([
    ask(`https://api.github.com/repos/${config.repo.owner}/${config.repo.name}`, { headers }),
    loginOf(headers, ask),
  ]);
  if (res.status === 401) return null;
  if (!res.ok) return { token, read: false, push: false };
  const { permissions = {} } = await res.json().catch(() => ({}));
  const may = { read: permissions.pull === true, push: permissions.push === true, login };
  known.set(id, { may, until: Date.now() + 10 * 60_000 });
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
