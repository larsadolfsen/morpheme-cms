import { json } from './not-found.js';
import { mayEdit } from './session.js';
import { PROVIDERS, providersFor, reportFrom } from '../lib/serviceStatus.mjs';
import { feedOf } from '../lib/serviceFeed.mjs';

export async function statusReport(env) {
  const [github, cloudflare] = await Promise.all(PROVIDERS.map((provider) => feedOf(provider.feed)));
  const names = new Set(PROVIDERS.flatMap((p) => p.components.flatMap((c) => c.needs ?? [])));
  const bound = [...names].filter((name) => env[name] != null);
  return reportFrom({ github, cloudflare }, providersFor(bound));
}

export async function handleStatus(request, env) {
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  return json(await statusReport(env));
}
