export type StoreConnection =
  | { connected: false; mayChange: boolean }
  | { connected: true; by: 'hand'; mayChange: boolean }
  | { connected: true; by: 'button'; site: string; since: string; mayChange: boolean };

export type ConnectionDeps = {
  fetch: (url: string, init: { method: string }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
  forgetCatalog: () => void;
  busy: string;
  failed: string;
};

export async function callConnection(method: 'GET' | 'POST' | 'DELETE', deps: ConnectionDeps): Promise<StoreConnection> {
  let res;
  try {
    res = await deps.fetch('/api/store/connection', { method });
  } catch {
    throw new Error(deps.failed);
  }
  if (!res.ok) throw new Error(res.status === 429 ? deps.busy : deps.failed);
  let found: StoreConnection;
  try {
    found = (await res.json()) as StoreConnection;
  } catch {
    throw new Error(deps.failed);
  }
  if (method !== 'GET') deps.forgetCatalog();
  return found;
}
