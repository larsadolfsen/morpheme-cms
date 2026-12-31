const LINE = /^([ \t]*)(\/\/[ \t]*)?((?:"r2_buckets"[ \t]*:[ \t]*\[)?\{[ \t]*"binding"[ \t]*:[ \t]*"FILES"[^{}\n]*\}[^{}\n]*)$/m;

export function r2CachingOn(text: string): boolean | null {
  const line = LINE.exec(text);
  return line ? !line[2] : null;
}

export const withR2Caching = (text: string, on: boolean): string =>
  text.replace(LINE, (_, indent: string, _comment: string | undefined, line: string) => `${indent}${on ? '' : '// '}${line}`);

export const bucketOf = (text: string): string | null => /"bucket_name"\s*:\s*"([^"]+)"/.exec(LINE.exec(text)?.[3] ?? '')?.[1] ?? null;

export const jurisdictionOf = (text: string): string | null =>
  /"jurisdiction"\s*:\s*"([^"]+)"/.exec(LINE.exec(text)?.[3] ?? '')?.[1] ?? null;

export const JURISDICTIONS = ['eu'] as const;

export const withJurisdiction = (text: string, jurisdiction: string | null): string =>
  text.replace(LINE, (_, indent: string, comment: string | undefined, line: string) => {
    const without = line.replace(/,\s*"jurisdiction"\s*:\s*"[^"]*"/, '');
    const changed = jurisdiction ? without.replace(/("bucket_name"\s*:\s*"[^"]+")/, `$1, "jurisdiction": "${jurisdiction}"`) : without;
    return `${indent}${comment ?? ''}${changed}`;
  });

export const jurisdictionName = (jurisdiction: string): string => ({ eu: 'EU', fedramp: 'FedRAMP' })[jurisdiction] ?? jurisdiction;

export type PaidState = 'yes' | 'no' | 'no-key' | 'refused' | 'failed';

export async function planStatus(): Promise<PaidState> {
  try {
    const res = await fetch('/api/plan', { cache: 'no-store' });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return 'failed';
    return (await res.json()).paid;
  } catch {
    return 'failed';
  }
}

export type BucketState = 'ready' | 'no-bucket' | 'no-r2' | 'no-key' | 'refused' | 'failed';

export async function r2Status(bucket: string, jurisdiction: string | null): Promise<{ bound: boolean; bucket: BucketState }> {
  const query = new URLSearchParams({ bucket, ...(jurisdiction ? { jurisdiction } : {}) });
  try {
    const res = await fetch(`/api/r2?${query}`, { cache: 'no-store' });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return { bound: false, bucket: 'failed' };
    return await res.json();
  } catch {
    return { bound: false, bucket: 'failed' };
  }
}
