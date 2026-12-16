import { defaultDashboard, validDashboard } from './dashboard.mjs';
import type { StoredDashboard, Placement } from './dashboard.mjs';
import type { WidgetDefinition } from './widgets';

export async function loadDashboard(
  ask: typeof fetch = (input, init) => fetch(input, init),
  newId: () => string = () => crypto.randomUUID(),
): Promise<StoredDashboard> {
  const res = await ask('/api/dashboard', { cache: 'no-store' });
  const body: unknown = res.headers.get('content-type')?.includes('application/json') ? await res.json().catch(() => null) : null;
  const error = (body as { error?: unknown } | null)?.error;
  if (res.status === 503 && error === 'no-storage') return defaultDashboard(newId);
  if (!res.ok) throw new Error(`The dashboard answered ${res.status}`);
  const stored = (body as { dashboard?: unknown } | null)?.dashboard;
  if (stored === null) return defaultDashboard(newId);
  const dashboard = validDashboard(stored);
  if (!dashboard) throw new Error('The stored dashboard is not valid');
  return dashboard;
}

export function placementsOf(
  dashboard: StoredDashboard,
  widgets: Map<string, WidgetDefinition>,
): { placement: Placement; definition: WidgetDefinition }[] {
  return dashboard.widgets.flatMap((placement) => {
    const definition = widgets.get(placement.widget);
    return definition ? [{ placement, definition }] : [];
  });
}

export class DashboardSaveError extends Error {
  kind: 'no-storage' | 'invalid' | 'too-big' | 'failed';
  status: number;
  constructor(kind: 'no-storage' | 'invalid' | 'too-big' | 'failed', status: number) {
    super(`The dashboard was not saved (${kind}, ${status})`);
    this.name = 'DashboardSaveError';
    this.kind = kind;
    this.status = status;
  }
}

export async function saveDashboard(dashboard: StoredDashboard, ask: typeof fetch = (input, init) => fetch(input, init)): Promise<void> {
  let res: Response;
  try {
    res = await ask('/api/dashboard', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(dashboard),
    });
  } catch {
    throw new DashboardSaveError('failed', 0);
  }
  if (res.ok) return;
  const body: unknown = res.headers.get('content-type')?.includes('application/json') ? await res.json().catch(() => null) : null;
  const error = (body as { error?: unknown } | null)?.error;
  if (res.status === 503 && error === 'no-storage') throw new DashboardSaveError('no-storage', res.status);
  if (res.status === 400) throw new DashboardSaveError('invalid', res.status);
  if (res.status === 413) throw new DashboardSaveError('too-big', res.status);
  throw new DashboardSaveError('failed', res.status);
}
