import type { AppPageProps } from './apps';
import type { Part } from './schema';

export type ChangeTexts = { edited: (what: string) => string; setTo: (what: string, value: string) => string };

export async function partChange(
  what: string,
  values: Record<string, unknown>,
  changedTo: Part['changedTo'],
  props: AppPageProps,
  texts: ChangeTexts,
): Promise<string> {
  try {
    const value = await changedTo?.(values, props);
    if (value) return texts.setTo(what, value);
  } catch {}
  return texts.edited(what);
}
