export type Connection = { id: string; name: string; login: string; created: string; lastUsed: string | null };
export type Assistants = { ready: boolean; address: string; mayChange: boolean; connections: Connection[] };

export type AssistantsDeps = {
  fetch: (url: string, init: { method: string }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;
  forbidden: string;
  failed: string;
};

const ID = /^[\w-]+$/;

export async function callAssistants(method: 'GET' | 'DELETE', id: string | undefined, deps: AssistantsDeps): Promise<Assistants> {
  if (method === 'DELETE' && !(id && ID.test(id))) throw new Error(deps.failed);
  let res;
  try {
    res = await deps.fetch(method === 'DELETE' ? `/api/mcp/connections/${id}` : '/api/mcp/connections', { method });
  } catch {
    throw new Error(deps.failed);
  }
  if (!res.ok) throw new Error(res.status === 403 ? deps.forbidden : deps.failed);
  let found: Assistants;
  try {
    found = (await res.json()) as Assistants;
  } catch {
    throw new Error(deps.failed);
  }
  if (!found || !Array.isArray(found.connections) || typeof found.address !== 'string') throw new Error(deps.failed);
  return found;
}

export function lastUsedOf(connection: Pick<Connection, 'lastUsed'>): Date | null {
  const at = connection.lastUsed ? new Date(connection.lastUsed) : null;
  return at && !Number.isNaN(at.getTime()) ? at : null;
}
