// A fallback face for every self-hosted web font, made by the build. Until the web font arrives the browser draws the text in the next
// font of the family stack; when it arrives the lines wrap differently and the page shifts. A fallback face is a system font
// (Arial, Helvetica, Liberation Sans or Arimo, all one metric) scaled with `size-adjust` and the three vertical overrides to the
// web font's own metrics, so the text before and after the swap takes the same room.
//
// The build reads each `@font-face` of the site's stylesheet, the font file it names, computes the face and names it in every
// family stack right after the real family. A theme author writes no metrics and no fallback name. This is the build's own output,
// not a fallback in the sense of CLAUDE.md, *No backwards compatibility, no fallback*.
//
// A face that cannot be read (no file, a format the parser does not know, no metrics) is skipped and the build goes on: its family
// keeps the stack it has. `fontkit` (foliojs) is a peer dependency like beasties, used at build time only; when it cannot be loaded nothing is changed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** What Arial, Helvetica, Liberation Sans and Arimo share: the vertical metrics of Arial (units per em 2048, as in its `hhea` table). */
export const SYSTEM_FONT = { unitsPerEm: 2048, ascent: 1854, descent: -434, lineGap: 67 };

/** The advance widths of Arial's printable ASCII characters, in 1/1000 em, from U+20 (the Helvetica widths Arial and Liberation Sans keep). */
const ARIAL_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278,
  278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722,
  667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556,
  556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

/** Used when a site has no text to weigh the letters by: the letters of English text, as often as they occur. */
const SAMPLE_TEXT = 'the quick brown fox jumps over the lazy dog and then some more words are written in every sentence of a page ';

/** The system fonts a fallback face names, in order; the first one the visitor has is used. */
export const SYSTEM_SOURCES = 'local(Arial),local(Helvetica),local("Liberation Sans"),local(Arimo)';

/** The fonts the parser reads (the format of the file, not its `format()` hint). */
const READABLE = /\.(woff2?|ttf|otf)(\?|#|$)/i;

const FACE = /@font-face\s*\{[^{}]*\}/g;
const FALLBACK_SUFFIX = ' Fallback';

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

/** The width in em of a string in the system font (Arial's advances; its own kerning is not counted, no file of it is at hand). */
const systemWidth = (text) => [...text].reduce((sum, c) => sum + ARIAL_WIDTHS[c.codePointAt(0) - 0x20] / 1000, 0);

/** How much wider the system font sets the site's text than the web font does: the sum of the widths of its words and spaces, in the web
 * font (kerned) over the same in the system font. @param {(text: string) => number} width the web font's width in em of a string
 * @param {{ words: Map<string, number>, spaces: number }} stats */
export function widthRatio(width, stats) {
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

/** The fallback face of one real face, from its metrics: `size-adjust` makes the site's own text as wide in the system font as in the web font
 * (its words measured whole, kerning included), the overrides keep the line box the web font's.
 * @param {string} family @param {FontMetrics} font @param {string} weight @param {string} style
 * @param {{ words: Map<string, number>, spaces: number }} stats the words of the site's text (`countWords`) */
export function fallbackFace(family, font, weight, style, stats) {
  const adjust = widthRatio(font.width, stats);
  const scale = font.unitsPerEm * adjust;
  const parts = [
    `font-family:"${family}${FALLBACK_SUFFIX}"`,
    `src:${SYSTEM_SOURCES}`,
    `size-adjust:${round(adjust)}`,
    `ascent-override:${round(font.ascent / scale)}`,
    `descent-override:${round(Math.abs(font.descent) / scale)}`,
    `line-gap-override:${round(font.lineGap / scale)}`,
  ];
  if (weight) parts.push(`font-weight:${weight}`);
  if (style) parts.push(`font-style:${style}`);
  return `@font-face{${parts.join(';')}}`;
}

/** Puts the fallback's name right after the family in every list that names it (`font-family`, and the `--mo-ref-typeface-*` and other
 * custom properties a theme keeps its stack in), outside the `@font-face` rules. @param {string} css @param {Set<string>} families */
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
        if (families.has(name) && !items.some((other) => unquote(other) === `${name}${FALLBACK_SUFFIX}`)) {
          out.push(` "${name}${FALLBACK_SUFFIX}"`);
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
 * @param {(bytes: Uint8Array) => Promise<FontMetrics | undefined>} metricsOf
 * @param {{ words: Map<string, number>, spaces: number }} [stats] the words of the site's text (`countWords`), to weigh the widths by */
export async function withFontFallbacks(css, load, metricsOf, stats = countWords('')) {
  const byFamily = new Map();
  for (const rule of css.match(FACE) ?? []) {
    const family = unquote(descriptor(rule, 'font-family') ?? '');
    if (!family || family.endsWith(FALLBACK_SUFFIX) || !fileOf(rule)) continue;
    const list = byFamily.get(family) ?? [];
    list.push(rule);
    byFamily.set(family, list);
  }
  const added = [];
  const families = new Set();
  for (const [family, rules] of byFamily) {
    const rule = rules.find(coversLatin) ?? rules[0];
    try {
      const bytes = load(fileOf(rule));
      const font = bytes && (await metricsOf(bytes));
      if (!font || !(font.unitsPerEm > 0) || !(font.ascent > 0)) continue;
      // one face per family, over the range of weights and the style of the faces it stands for
      const weights = rules.map((r) => descriptor(r, 'font-weight')).filter(Boolean);
      const styles = new Set(rules.map((r) => descriptor(r, 'font-style') ?? 'normal'));
      added.push(fallbackFace(family, font, weights.length ? weightRange(weights) : '', styles.size === 1 ? [...styles][0] : '', stats));
      families.add(family);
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

/** @typedef {{ unitsPerEm: number, ascent: number, descent: number, lineGap: number, width: (text: string) => number }} FontMetrics a font's vertical metrics
 * and the width of a string in em, laid out the way a browser does (kerning and ligatures applied) */

/** The metrics of a font file (woff2, woff, ttf or otf), from `fontkit`, or `undefined` when it cannot be loaded. @returns {Promise<((bytes: Uint8Array) => Promise<FontMetrics | undefined>) | undefined>} */
export async function fontMetrics() {
  let create;
  try {
    ({ create } = await import('fontkit'));
  } catch {
    return undefined;
  }
  return async (bytes) => {
    const font = create(Buffer.from(bytes));
    if (!font || font.fonts) return undefined; // a collection is not a web font
    const { unitsPerEm } = font;
    return {
      unitsPerEm,
      ascent: font.ascent,
      descent: font.descent,
      lineGap: font.lineGap,
      width: (text) => font.layout(text).positions.reduce((sum, p) => sum + p.xAdvance, 0) / unitsPerEm,
    };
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
