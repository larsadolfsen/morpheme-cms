import type { StatusReport } from '../../../../lib/serviceStatus.mjs';

const KEEP_MS = 60_000;
const TIMEOUT_MS = 5000;
let kept: { report: StatusReport; at: number } | null = null;

export async function serviceStatus({ fresh = false }: { fresh?: boolean } = {}): Promise<StatusReport | null> {
  if (!fresh && kept && Date.now() - kept.at < KEEP_MS) return kept.report;
  try {
    const res = await fetch('/api/status', { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
    const report = (await res.json()) as StatusReport;
    kept = { report, at: Date.now() };
    return report;
  } catch {
    return null;
  }
}
