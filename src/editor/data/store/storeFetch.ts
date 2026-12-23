export const STORE_TIMEOUT_MS = 15_000;

export function timedFetch(
  fetchFn: (url: string, init?: RequestInit) => Promise<Response>,
  url: string,
  init: RequestInit = {},
  ms: number = STORE_TIMEOUT_MS,
): Promise<Response> {
  return fetchFn(url, { ...init, signal: AbortSignal.timeout(ms) });
}
