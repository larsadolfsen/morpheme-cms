import type { Field, PreviewVariant } from './schema';
import { blockNameOf } from '../lib/appId.mjs';

export type SharedTexts = {
  fields: Field[];
  values: Record<string, unknown>;
  preview?: { props?: Record<string, unknown>; shared?: boolean; variants?: PreviewVariant[] };
  upgradeValues?: (values: Record<string, unknown>) => Record<string, unknown>;
  storedValues?: (values: Record<string, unknown>) => Record<string, unknown>;
};
export const defineShared = (texts: SharedTexts) => texts;

export function sharedTexts(
  declared: Record<string, SharedTexts>,
  saved: Record<string, Record<string, unknown> | undefined>,
): Record<string, Record<string, any>> {
  return Object.fromEntries(
    Object.entries(declared).map(([path, texts]) => [blockNameOf(path), { ...texts.values, ...saved[blockNameOf(path)] }]),
  );
}

export const sharedIn = (site: unknown, type: string, values: Record<string, unknown>): Record<string, any> => ({
  ...values,
  ...(site as { blocks?: Record<string, Record<string, unknown>> }).blocks?.[type],
});

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all));
