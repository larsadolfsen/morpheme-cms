import { json } from './not-found.js';
import { mayEdit } from './session.js';

const NO_BUCKET = 10006;
const NO_R2 = 10042;
const NAME = /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/;
const JURISDICTION = /^(eu|fedramp)$/;

export async function handleR2(request, env) {
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  const params = new URL(request.url).searchParams;
  const name = params.get('bucket') ?? '';
  const jurisdiction = params.get('jurisdiction');
  if (!NAME.test(name)) return json({ error: 'bucket' }, 400);
  if (jurisdiction !== null && !JURISDICTION.test(jurisdiction)) return json({ error: 'jurisdiction' }, 400);
  return json({ bound: !!env.FILES, bucket: await bucketAt(env, name, jurisdiction) });
}

async function bucketAt(env, name, jurisdiction) {
  const account = env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = env.CLOUDFLARE_R2_TOKEN?.trim();
  if (!account || !token) return 'no-key';
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/r2/buckets/${name}`, {
      headers: { authorization: `Bearer ${token}`, ...(jurisdiction ? { 'cf-r2-jurisdiction': jurisdiction } : {}) },
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.success) return 'ready';
    const codes = (body.errors ?? []).map((e) => e.code);
    if (codes.includes(NO_R2)) return 'no-r2';
    if (codes.includes(NO_BUCKET)) return 'no-bucket';
    if (res.status === 401 || res.status === 403) return 'refused';
    return 'failed';
  } catch {
    return 'failed';
  }
}
