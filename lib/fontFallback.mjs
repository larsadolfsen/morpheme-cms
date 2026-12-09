// A fallback face for every self-hosted web font, made by the build. Until the web font arrives the browser draws the text in the next
// font of the family stack; when it arrives the lines wrap differently and the page shifts. A fallback face is a system font
// of the font's kind (sans-serif: Arial or Liberation Sans; serif: Times New Roman or Liberation Serif; monospace: Courier New or
// Liberation Mono) scaled with `size-adjust` and the three vertical overrides to the web font's own metrics, so the text before and
// after the swap takes the same room. Before it, in the stack, comes a face for the font's own name on the device (`local()`), so a
// device that has the font installed shows it while the site's copy loads.
//
// The build reads each `@font-face` of the site's stylesheet, the font file it names and the generic family the theme names after the
// font in its stacks (`sans-serif`, `serif` or `monospace`; `system-ui` and `ui-sans-serif` count as sans-serif), computes the faces and
// names them in every family stack right after the real family. A theme author writes no metrics and no fallback name. A self-hosted
// family with no generic family after it fails the build: there is no default kind. This is the build's own output,
// not a fallback in the sense of CLAUDE.md, *No backwards compatibility, no fallback*.
//
// A face that cannot be read (no file, a format the parser does not know, no metrics) is skipped and the build goes on: its family
// keeps the stack it has. `fontkit` (foliojs) and `@fontsource/arimo`, `@fontsource/tinos` and `@fontsource/cousine` (the files of the
// three stand-in fonts' metric twins) are required peer dependencies like `@fontsource-variable/roboto`, used at build time only and never served.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

/** Used when a site has no text to weigh the letters by: the letters of English text, as often as they occur. */
const SAMPLE_TEXT = 'the quick brown fox jumps over the lazy dog and then some more words are written in every sentence of a page ';

/** The stand-in of each kind of font: the system fonts its fallback face names, in order (the first one the visitor has is used), and the file
 * of the font with the same advance widths and kerning that the width is measured with (Arimo is Arial's and Liberation Sans's twin, Tinos
 * Times New Roman's and Liberation Serif's, Cousine Courier New's and Liberation Mono's). */
export const STAND_INS = {
  'sans-serif': { sources: 'local("Arial"),local("Liberation Sans")', file: '@fontsource/arimo/files/arimo-latin-400-normal.woff2' },
  serif: { sources: 'local("Times New Roman"),local("Liberation Serif")', file: '@fontsource/tinos/files/tinos-latin-400-normal.woff2' },
  monospace: { sources: 'local("Courier New"),local("Liberation Mono")', file: '@fontsource/cousine/files/cousine-latin-400-normal.woff2' },
};

/** The kind a generic family of a font stack stands for. */
const KIND_OF = {
  'sans-serif': 'sans-serif',
  'system-ui': 'sans-serif',
  'ui-sans-serif': 'sans-serif',
  serif: 'serif',
  'ui-serif': 'serif',
  monospace: 'monospace',
  'ui-monospace': 'monospace',
};

/** The fonts the parser reads (the format of the file, not its `format()` hint). */
const READABLE = /\.(woff2?|ttf|otf)(\?|#|$)/i;

const FACE = /@font-face\s*\{[^{}]*\}/g;
const FALLBACK_SUFFIX = ' Fallback';
const LOCAL_SUFFIX = ' Local';

const unquote = (name) => name.trim().replace(/^(["'])(.*)\1$/, '$2');
const descriptor = (rule, name) => new RegExp(`(?:^|[{;\\s])${name}\\s*:\\s*([^;}]*)`, 'i').exec(rule)?.[1]?.trim();
/** The words of a site's text, as often as each occurs, and how many spaces lie between them: what the letters are weighed by. Words are
 * measured whole, so the web font's kerning counts. Only printable ASCII is kept (the system font's widths are known for it).
 * @param {string} text @param {{ words: Map<string, number>, spaces: number }} [stats] */
export function countWords(text, stats = { words: new Map(), spaces: 0 }) {
  for (const word of text.replace(/[^\x20-\x7e]+/g, ' ').split(/\s+/)) {
    if (!word) continue;
    stats.words.set(word, (stats.words.get(word) ?? 0) + 1);
    stats.spaces++;
  }
  return stats;
}

/** How much wider the system font sets the site's text than the web font does: the sum of the widths of its words and spaces, in the web
 * font over the same in the system font, both laid out with their own kerning. @param {(text: string) => number} width the web font's
 * width in em of a string @param {(text: string) => number} systemWidth the same in the system font
 * @param {{ words: Map<string, number>, spaces: number }} stats */
export function widthRatio(width, systemWidth, stats) {
  const sample = stats.words.size ? stats : countWords(SAMPLE_TEXT);
  let web = sample.spaces * width(' ');
  let system = sample.spaces * systemWidth(' ');
  for (const [word, n] of sample.words) {
    web += n * width(word);
    system += n * systemWidth(word);
  }
  return web / system;
}

const round = (n) => `${Math.round(n * 10000) / 100}%`;

/** The first file of a face's `src` that the parser reads, as the address in the stylesheet. @param {string} rule */
function fileOf(rule) {
  const src = descriptor(rule, 'src') ?? '';
  for (const m of src.matchAll(/url\(\s*(["']?)([^)"']+)\1\s*\)/g)) if (READABLE.test(m[2])) return m[2];
  return undefined;
}

/** Whether a face covers basic Latin: no `unicode-range` or one that includes `U+41`, the face a page's text mostly uses. @param {string} rule */
function coversLatin(rule) {
  const range = descriptor(rule, 'unicode-range');
  if (!range) return true;
  return range.split(',').some((r) => {
    const m = /U\+([\da-f?]+)(?:-([\da-f]+))?/i.exec(r);
    if (!m) return false;
    const from = parseInt(m[1].replace(/\?/g, '0'), 16);
    const to = m[2] ? parseInt(m[2], 16) : parseInt(m[1].replace(/\?/g, 'f'), 16);
    return from <= 0x41 && to >= 0x41;
  });
}

/** The kind of a web font family, from the generic family the stylesheet names after it: the first one after the family in each `font-family` list
 * and custom property that names it, outside the `@font-face` rules. Throws when no list names one, or two lists name different kinds:
 * there is no default kind. @param {string} css @param {string} family @param {string} file the font file, for the message */
export function kindOf(css, family, file) {
  const kinds = new Set();
  for (const part of css.split(FACE))
    for (const [, , value] of part.matchAll(/((?:font-family|--[\w-]+)\s*:)([^;{}]*)/gi)) {
      const items = value.split(',').map((item) => item.replace(/!important\s*$/i, '').trim());
      const at = items.findIndex((item) => unquote(item) === family);
      if (at < 0) continue;
      const generic = items.slice(at + 1).find((item) => item.toLowerCase() in KIND_OF);
      if (generic) kinds.add(KIND_OF[generic.toLowerCase()]);
    }
  if (kinds.size === 1) return [...kinds][0];
  throw new Error(
    kinds.size
      ? `The font "${family}" (${file}) is named with different generic families in the stylesheet (${[...kinds].join(', ')}): name one.`
      : `The self-hosted font "${family}" (${file}) has no generic family after it in any font stack. Name sans-serif, serif or monospace after it, e.g. "${family}", sans-serif.`,
  );
}

/** The face for the font's own name on the device: the font as an installed copy of it, when the visitor has one, so it shows while the site's copy loads.
 * @param {string} family @param {FontMetrics} font @param {string} weight @param {string} style */
export function localFace(family, font, weight, style) {
  const names = [font.fullName, font.postscriptName].filter(Boolean);
  if (!names.length) return undefined;
  const parts = [`font-family:"${family}${LOCAL_SUFFIX}"`, `src:${names.map((n) => `local("${n.replace(/["\\]/g, '')}")`).join(',')}`];
  if (weight) parts.push(`font-weight:${weight}`);
  if (style) parts.push(`font-style:${style}`);
  return `@font-face{${parts.join(';')}}`;
}

/** The fallback face of one real face, from its metrics: `size-adjust` makes the site's own text as wide in the system font as in the web font
 * (its words measured whole, the kerning of both fonts included), the overrides keep the line box the web font's.
 * @param {string} family @param {FontMetrics} font @param {string} weight @param {string} style
 * @param {{ words: Map<string, number>, spaces: number }} stats the words of the site's text (`countWords`)
 * @param {(text: string) => number} systemWidth the width in em of a string in the stand-in's twin font (`fontMetrics`)
 * @param {keyof typeof STAND_INS} kind the kind of the font: which stand-in the face names */
export function fallbackFace(family, font, weight, style, stats, systemWidth, kind) {
  const adjust = widthRatio(font.width, systemWidth, stats);
  const scale = font.unitsPerEm * adjust;
  const parts = [
    `font-family:"${family}${FALLBACK_SUFFIX}"`,
    `src:${STAND_INS[kind].sources}`,
    `size-adjust:${round(adjust)}`,
    `ascent-override:${round(font.ascent / scale)}`,
    `descent-override:${round(Math.abs(font.descent) / scale)}`,
    `line-gap-override:${round(font.lineGap / scale)}`,
  ];
  if (weight) parts.push(`font-weight:${weight}`);
  if (style) parts.push(`font-style:${style}`);
  return `@font-face{${parts.join(';')}}`;
}

/** Puts the names of a family's faces right after the family in every list that names it (`font-family`, and the `--mo-ref-typeface-*` and other
 * custom properties a theme keeps its stack in), outside the `@font-face` rules: the own-name face first, then the stand-in.
 * @param {string} css @param {Map<string, string[]>} families the face names to add, by family */
export function nameFallbacks(css, families) {
  const parts = css.split(FACE);
  const faces = css.match(FACE) ?? [];
  const named = parts.map((part) =>
    part.replace(/((?:font-family|--[\w-]+)\s*:)([^;{}]*)/gi, (whole, head, value) => {
      if (/^\s*var\(/.test(value) && !value.includes(',')) return whole;
      const items = value.split(',');
      const out = [];
      let changed = false;
      for (const item of items) {
        out.push(item);
        const name = unquote(item.replace(/!important\s*$/i, ''));
        const names = families.get(name);
        if (names && !items.some((other) => unquote(other) === names[0])) {
          for (const added of names) out.push(` "${added}"`);
          changed = true;
        }
      }
      return changed ? head + out.join(',') : whole;
    }),
  );
  return named.map((part, i) => part + (faces[i] ?? '')).join('');
}

/** The stylesheet with a fallback face for each web font family it declares, named in the family stacks, or the same text when nothing
 * can be made. @param {string} css @param {(address: string) => Uint8Array | undefined} load the bytes of a font file, by its address in the stylesheet
 * @param {{ metricsOf: (bytes: Uint8Array) => Promise<FontMetrics | undefined>, systemWidths: Record<string, (text: string) => number> }} fonts `fontMetrics()`
 * @param {{ words: Map<string, number>, spaces: number }} [stats] the words of the site's text (`countWords`), to weigh the widths by */
export async function withFontFallbacks(css, load, { metricsOf, systemWidths }, stats = countWords('')) {
  const byFamily = new Map();
  for (const rule of css.match(FACE) ?? []) {
    const family = unquote(descriptor(rule, 'font-family') ?? '');
    if (!family || family.endsWith(FALLBACK_SUFFIX) || !fileOf(rule)) continue;
    const list = byFamily.get(family) ?? [];
    list.push(rule);
    byFamily.set(family, list);
  }
  const added = [];
  const families = new Map();
  for (const [family, rules] of byFamily) {
    const rule = rules.find(coversLatin) ?? rules[0];
    const kind = kindOf(css, family, fileOf(rule)); // throws: a self-hosted font of no kind fails the build
    try {
      const bytes = load(fileOf(rule));
      const font = bytes && (await metricsOf(bytes));
      if (!font || !(font.unitsPerEm > 0) || !(font.ascent > 0)) continue;
      // one face per family, over the range of weights and the style of the faces it stands for
      const weights = rules.map((r) => descriptor(r, 'font-weight')).filter(Boolean);
      const styles = new Set(rules.map((r) => descriptor(r, 'font-style') ?? 'normal'));
      const weight = weights.length ? weightRange(weights) : '';
      const style = styles.size === 1 ? [...styles][0] : '';
      const own = localFace(family, font, weight, style);
      if (own) added.push(own);
      added.push(fallbackFace(family, font, weight, style, stats, systemWidths[kind], kind));
      families.set(family, [...(own ? [`${family}${LOCAL_SUFFIX}`] : []), `${family}${FALLBACK_SUFFIX}`]);
    } catch {
      // an unreadable file: this family keeps its stack
    }
  }
  if (!added.length) return css;
  return nameFallbacks(css, families) + added.join('');
}

/** The one `font-weight` value that covers the weights of several faces (`400`, `700` -> `400 700`; `100 900` stays). @param {string[]} weights */
function weightRange(weights) {
  const numbers = weights.flatMap((w) => w.split(/\s+/).map(Number)).filter((n) => Number.isFinite(n));
  if (!numbers.length) return '';
  const low = Math.min(...numbers);
  const high = Math.max(...numbers);
  return low === high ? String(low) : `${low} ${high}`;
}

/** @typedef {{ unitsPerEm: number, ascent: number, descent: number, lineGap: number, fullName?: string, postscriptName?: string, width: (text: string) => number }} FontMetrics a font's names, vertical metrics
 * and the width of a string in em, laid out the way a browser does (kerning and ligatures applied) */

/** What the faces are measured with, from `fontkit` and the files of the three stand-ins' twins (`STAND_INS`): the metrics and names of a web font file
 * (woff2, woff, ttf or otf) and, for each kind, the twin's width of a string, both laid out the way a browser does (kerning and ligatures applied).
 * All four packages are required peer dependencies every site has, so a failure to load one is an error, not a reason to build without faces.
 * @returns {Promise<{ metricsOf: (bytes: Uint8Array) => Promise<FontMetrics | undefined>, systemWidths: Record<string, (text: string) => number> }>} */
export async function fontMetrics() {
  const { create } = await import('fontkit');
  const widthIn = (font) => (text) => font.layout(text).positions.reduce((sum, p) => sum + p.xAdvance, 0) / font.unitsPerEm;
  const require = createRequire(import.meta.url);
  const systemWidths = {};
  for (const [kind, { file }] of Object.entries(STAND_INS)) systemWidths[kind] = widthIn(create(readFileSync(require.resolve(file))));
  return {
    systemWidths,
    metricsOf: async (bytes) => {
      const font = create(Buffer.from(bytes));
      if (!font || font.fonts) return undefined; // a collection is not a web font
      return {
        unitsPerEm: font.unitsPerEm,
        ascent: font.ascent,
        descent: font.descent,
        lineGap: font.lineGap,
        fullName: font.fullName,
        postscriptName: font.postscriptName,
        width: widthIn(font),
      };
    },
  };
}

/** Reads the font files of a built site: `root` is the output folder, an address starts with `/`. @param {string} root */
export function fontLoader(root) {
  return (address) => {
    const path = address.split(/[?#]/)[0];
    if (!path.startsWith('/') || path.includes('..')) return undefined;
    try {
      return readFileSync(join(root, path));
    } catch {
      return undefined;
    }
  };
}
