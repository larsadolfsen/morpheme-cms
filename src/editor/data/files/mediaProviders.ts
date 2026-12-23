import type { MediaItem } from '../../../../lib/mediaProviders.mjs';

export type { MediaItem };
export type ProviderRef = { app: string; id: string; label: string };

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const base = (p: ProviderRef) => `/api/media-providers/${encodeURIComponent(p.app)}/${encodeURIComponent(p.id)}`;

async function answer<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) throw new ProviderError(data.error ?? 'failed', res.status);
  return data;
}

export async function providerNeedsKey(p: ProviderRef): Promise<boolean> {
  const all = await answer<{ app: string; id: string; needsKey: boolean; connected: boolean }[]>(await fetch('/api/media-providers'));
  const found = all.find((x) => x.app === p.app && x.id === p.id);
  return !!found && found.needsKey && !found.connected;
}

export async function saveProviderKey(p: ProviderRef, key: string): Promise<void> {
  await answer(
    await fetch(`${base(p)}/key`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }) }),
  );
}

export const removeProviderKey = async (p: ProviderRef): Promise<void> =>
  void (await answer(await fetch(`${base(p)}/key`, { method: 'DELETE' })));

export async function searchProvider(
  p: ProviderRef,
  query: string,
  page: number,
): Promise<{ items: MediaItem[]; totalPages: number | null }> {
  const params = new URLSearchParams({ query, page: String(page) });
  return answer(await fetch(`${base(p)}/search?${params}`));
}

export const providerImage = (p: ProviderRef, url: string) => `${base(p)}/image?${new URLSearchParams({ url })}`;

export async function providerFile(p: ProviderRef, item: MediaItem): Promise<File> {
  const res = await fetch(providerImage(p, item.url));
  if (!res.ok) throw new ProviderError('image', res.status);
  const blob = await res.blob();
  const ending = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  return new File([blob], `${p.id}-${item.id}.${ending}`, { type: blob.type });
}

export function trackProviderDownload(p: ProviderRef, item: MediaItem): void {
  if (!item.downloadTrackingUrl) return;
  void fetch(`${base(p)}/track`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: item.downloadTrackingUrl }),
  }).catch(() => {});
}
