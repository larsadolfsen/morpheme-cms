import { json } from './not-found.js';
import { mayEdit } from './session.js';

const PAID_STATES = ['paid', 'trial', 'provisioned'];

export async function handlePlan(request, env) {
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  return json({ paid: await paidAt(env) });
}

export function paidFrom(subscriptions) {
  if (!Array.isArray(subscriptions)) return false;
  return subscriptions.some((subscription) => {
    if (String(subscription?.rate_plan?.id ?? '').toLowerCase() !== 'workers_paid') return false;
    const state = subscription.state;
    return state === undefined || state === null || PAID_STATES.includes(String(state).toLowerCase());
  });
}

async function paidAt(env) {
  const account = env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = env.CLOUDFLARE_R2_TOKEN?.trim();
  if (!account || !token) return 'no-key';
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/subscriptions`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.success) return paidFrom(body.result) ? 'yes' : 'no';
    if (res.status === 401 || res.status === 403) return 'refused';
    return 'failed';
  } catch {
    return 'failed';
  }
}
