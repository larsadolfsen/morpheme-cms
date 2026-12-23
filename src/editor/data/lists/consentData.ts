import type { ConsentCategory } from '../../../../lib/cookieCategories.mjs';

export type ConsentAnswer = { id: string; at: string; choices: Partial<Record<ConsentCategory, boolean>>; version: string };

export const CONSENT_API = '/api/consent';

export async function loadConsents(query = ''): Promise<{ entries: ConsentAnswer[]; total: number } | null> {
  const res = await fetch(`${CONSENT_API}${query ? `?q=${encodeURIComponent(query)}` : ''}`, { cache: 'no-store' });
  if (res.status === 503 || !res.headers.get('content-type')?.includes('application/json')) return null;
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as { entries: ConsentAnswer[]; total: number };
}

export async function deleteConsents(id: string): Promise<number> {
  const res = await fetch(CONSENT_API, { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) });
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as { deleted: number }).deleted;
}
