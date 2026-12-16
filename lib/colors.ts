import type { Dynamic } from './dynamic-colors';
import { neutralVariant20, primaryTones } from './ref-palette.ts';

export type ColorSet = Record<string, string>;
export type Colors = { light: ColorSet; dark: ColorSet; dynamic?: Dynamic };
export const MODES = ['light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

const HEX = /^#[0-9a-f]{6}$/i;
const NAME = /^[a-z][a-z0-9-]*$/;

export const isColor = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);

export function colorProblems(value: unknown, names: string[]): string[] {
  const colors = (value ?? {}) as Partial<Record<Mode, unknown>>;
  return MODES.flatMap((mode) => {
    const set = (colors[mode] ?? {}) as Record<string, unknown>;
    return names.filter((name) => !isColor(set[name])).map((name) => `${mode}.${name}: ${JSON.stringify(set[name] ?? null)}`);
  });
}

export const LEGACY_NAMES: Record<string, string | null> = {
  bg: 'surface',
  surface: 'surface-container-lowest',
  'surface-default': null,
  tint: 'surface-container-high',
  ink: 'on-surface',
  muted: 'on-surface-variant',
  line: 'outline-variant',
  accent: 'primary',
  'accent-hover': null,
  'on-accent': 'on-primary',
  'accent-container': 'primary-container',
  'on-accent-container': 'on-primary-container',
};

const isSet = (set: unknown): set is ColorSet => !!set && typeof set === 'object' && !Array.isArray(set);

const legacy = (set: unknown): boolean =>
  isSet(set) && Object.keys(LEGACY_NAMES).some((name) => name !== 'surface' && Object.hasOwn(set, name));

function renamed(set: ColorSet): ColorSet {
  const cards = Object.hasOwn(set, 'bg');
  const out: ColorSet = {};
  for (const [name, value] of Object.entries(set)) {
    const to = name === 'surface' ? (cards ? LEGACY_NAMES.surface : name) : Object.hasOwn(LEGACY_NAMES, name) ? LEGACY_NAMES[name] : name;
    if (to === null) continue;
    if (to !== name && Object.hasOwn(set, to) && !(to === 'surface' && cards)) continue;
    out[to] = value;
  }
  return out;
}

export function withMaterialNames(colors: Colors): Colors {
  if (!MODES.some((mode) => legacy(colors?.[mode]))) return colors;
  return { ...colors, ...Object.fromEntries(MODES.filter((mode) => legacy(colors[mode])).map((mode) => [mode, renamed(colors[mode])])) };
}

function declarations(set: ColorSet): string {
  return Object.entries(set)
    .map(([name, value]) => {
      if (!NAME.test(name) || !isColor(value)) throw new Error(`Not a colour: ${name}: ${JSON.stringify(value)}`);
      return `--mo-sys-color-${name}:${value};`;
    })
    .join('');
}

export const pageColor = (set: ColorSet): string => set.surface;

export function colorsCss(colors: Colors): string {
  const dark = declarations(colors.dark);
  const nv20 = neutralVariant20(colors.dynamic?.source);
  const primary = primaryTones(colors.dynamic?.source);
  const primaryDeclarations = primary
    ? Object.entries(primary)
        .map(([tone, hex]) => `--mo-ref-palette-primary${tone}:${hex};`)
        .join('')
    : '';
  return (
    `:root{${declarations(colors.light)}${nv20 ? `--mo-ref-palette-neutral-variant20:${nv20};` : ''}${primaryDeclarations}}` +
    `@media (prefers-color-scheme: dark){:root:not([data-theme='light']){${dark}}}` +
    `:root[data-theme='dark']{${dark}}`
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export type ColorPair = { text: string; on: string; what: string; min?: number };

export function lowContrast(
  set: ColorSet,
  pairs: ColorPair[],
  kept: readonly string[] = [],
): (ColorPair & { ratio: number; min: number })[] {
  return pairs.flatMap((pair) => {
    if (kept.includes(pair.text) && pair.on.startsWith('surface')) return [];
    if (!isColor(set[pair.text]) || !isColor(set[pair.on])) return [];
    const ratio = contrast(set[pair.text], set[pair.on]);
    const min = pair.min ?? 4.5;
    return ratio < min ? [{ ...pair, ratio, min }] : [];
  });
}
