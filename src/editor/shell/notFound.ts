export type Missing = { path: string; count: number; first: string; last: string; from: string };

const API = '/api/not-found';

export async function loadNotFound(): Promise<Missing[] | null> {
  const res = await fetch(API, { cache: 'no-store' });
  if (res.status === 503 || !res.headers.get('content-type')?.includes('application/json')) return null;
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as { entries: Missing[] }).entries;
}

export async function forgetNotFound(paths: string[]): Promise<void> {
  const res = await fetch(API, {
    method: 'DELETE',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ paths }),
  });
  if (!res.ok) throw new Error(String(res.status));
}
