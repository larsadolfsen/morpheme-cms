export async function feedOf(url, fetcher = fetch, ms = 3000) {
  try {
    const res = await fetcher(url, { headers: { accept: 'application/json' }, cf: { cacheTtl: 60 }, signal: AbortSignal.timeout(ms) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
