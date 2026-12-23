import { DEFAULT_DENSITY, DENSITY_ATTRIBUTE, readDensity } from './settings.mjs';

export type Density = 'medium' | 'small';

const KEY = 'editor-density';

export function savedDensity(): Density {
  try {
    return (readDensity(localStorage.getItem(KEY)) as Density | null) ?? DEFAULT_DENSITY;
  } catch {
    return DEFAULT_DENSITY;
  }
}

export function applyDensity(density: Density) {
  document.documentElement.dataset.density = DENSITY_ATTRIBUTE[density];
}

export function setDensity(density: Density) {
  try {
    if (density === DEFAULT_DENSITY) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, density);
  } catch {}
  applyDensity(density);
}

export async function loadDensity(ask: typeof fetch = (input, init) => fetch(input, init)): Promise<Density | null> {
  const res = await ask('/api/settings', { cache: 'no-store' });
  const body: unknown = res.headers.get('content-type')?.includes('application/json') ? await res.json().catch(() => null) : null;
  if (res.status === 503 && (body as { error?: unknown } | null)?.error === 'no-storage') return null;
  if (!res.ok) throw new Error(`The settings answered ${res.status}`);
  const density = (body as { settings?: { density?: unknown } | null } | null)?.settings?.density;
  return readDensity(density) as Density | null;
}

export async function saveDensity(density: Density, ask: typeof fetch = (input, init) => fetch(input, init)): Promise<void> {
  const res = await ask('/api/settings', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ density }),
  });
  if (res.ok || res.status === 503) return;
  throw new Error(`The settings were not saved (${res.status})`);
}

export async function syncDensity(ask?: typeof fetch) {
  const kept = await loadDensity(ask).catch(() => null);
  if (kept) setDensity(kept);
}
