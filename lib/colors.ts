// The site's colours as data, in the site's file of colours (config.colors, e.g. src/data/colors.json):
// one set for light mode and one for dark, each a CSS variable by its name without "--":
//   { "light": { "bg": "#f6f4f1", "accent": "#a3345a", … }, "dark": { … } }
// and, when they are made from one source colour (dynamic colour, dynamic-colors.ts), the choice they were
// made from: "dynamic": { "source": "#a3345a", "variant": "tonalSpot", "contrast": "standard" }. (When each page takes
// its colours from its image, content-based colour, that is an app's: packages/editor/site/pageColors.ts.)
// The site writes them into the <head> of its pages (colorsCss), so its CSS and the blocks
// take them from there; the editor shows and changes them under "Colors" (Colors.tsx) and checks that
// text can be read on its background (contrast). No React or browser here: the build uses it too.

import type { Dynamic } from './dynamic-colors';
import { neutralVariant20, primaryTones } from './ref-palette.ts';

export type ColorSet = Record<string, string>;
export type Colors = { light: ColorSet; dark: ColorSet; dynamic?: Dynamic };
export const MODES = ['light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

const HEX = /^#[0-9a-f]{6}$/i;
const NAME = /^[a-z][a-z0-9-]*$/;

/** Whether a value is a colour as the file has it: # and six hex digits. */
export const isColor = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);

/** What is wrong with the content of a file of colours, a line for each ('dark.accent: "red"'), or []:
 * a mode or one of `names` missing, or a value that is not a colour. */
export function colorProblems(value: unknown, names: string[]): string[] {
  const colors = (value ?? {}) as Partial<Record<Mode, unknown>>;
  return MODES.flatMap((mode) => {
    const set = (colors[mode] ?? {}) as Record<string, unknown>;
    return names.filter((name) => !isColor(set[name])).map((name) => `${mode}.${name}: ${JSON.stringify(set[name] ?? null)}`);
  });
}

// One mode's colours as CSS declarations. Only names and values that cannot be anything but a colour,
// since the CSS goes straight into the page.
function declarations(set: ColorSet): string {
  return Object.entries(set)
    .map(([name, value]) => {
      if (!NAME.test(name) || !isColor(value)) throw new Error(`Not a colour: ${name}: ${JSON.stringify(value)}`);
      return `--mo-sys-color-${name}:${value};`;
    })
    .join('');
}

/** The colour of the editor's page in a mode: Surface, as everywhere on the site (Material 3's page colour). */
export const pageColor = (set: ColorSet): string => set.surface;

/** The colours as CSS for a <style> in the <head>: light mode on :root; dark mode when the phone or
 * computer is set to it (unless light is picked, data-theme="light" on <html>) and when dark is picked.
 * Throws on anything that is not a colour, so a broken file never reaches a page. */
export function colorsCss(colors: Colors): string {
  const dark = declarations(colors.dark);
  // M3's md.ref.palette.neutral-variant20 (the drawer's scrim), made from the site's source colour (lib/ref-palette.ts); a site without
  // one gets the scrim role at 80 %, so the drawer's scrim rule reads the token with no fallback.
  const nv20 = neutralVariant20(colors.dynamic?.source) ?? 'color-mix(in srgb, var(--mo-sys-color-scrim) 80%, transparent)';
  // M3's md.ref.palette.primary10, 30, 80 and 90 tones the page list's placeholder thumbnails use (avatar.css reads them). A site without a
  // source colour gets the roles they stand for there (tone 90 is the container in light mode and the label in dark mode, tone 30 the
  // container in dark mode, tone 10 the label in light mode), so avatar.css reads the tokens with no fallback.
  const primary = primaryTones(colors.dynamic?.source);
  const primaryDeclarations = primary
    ? Object.entries(primary)
        .map(([tone, hex]) => `--mo-ref-palette-primary${tone}:${hex};`)
        .join('')
    : '--mo-ref-palette-primary10:var(--mo-sys-color-on-primary-container);' +
      '--mo-ref-palette-primary30:var(--mo-sys-color-primary-container);' +
      '--mo-ref-palette-primary90:light-dark(var(--mo-sys-color-primary-container),var(--mo-sys-color-on-primary-container));';
  return (
    `:root{${declarations(colors.light)}--mo-ref-palette-neutral-variant20:${nv20};${primaryDeclarations}}` +
    `@media (prefers-color-scheme: dark){:root:not([data-theme='light']){${dark}}}` +
    `:root[data-theme='dark']{${dark}}`
  );
}

// A colour's relative luminance (WCAG 2).
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The contrast between two colours (WCAG 2), from 1 (the same) to 21 (black on white). Normal text
 * needs at least 4.5 (AA). */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** A pair of colours that must be readable: `text` on `on`, at least `min` (4.5 when left out), and
 * what it is in the site's words ("Text on buttons"). */
export type ColorPair = { text: string; on: string; what: string; min?: number };

/** The pairs in a mode that are too hard to read, with their contrast. `kept` are the roles the owner kept as chosen though
 * they are hard to read as text (`dynamic.kept`, Custom colours): the pairs with that role as text on a surface are skipped,
 * so neither Save nor the build stops on a choice the owner made. Nothing else is skipped. */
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
