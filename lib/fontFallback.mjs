// A site's text does not move when its web font arrives. Until the font is there the browser draws the text in the fallback font that the typeface
// names after it (`--mo-ref-typeface-fallback-sans-serif` or `-serif`, tokens/base/ref.css), and the letters of that font are a different
// height from the web font's. `font-size-adjust` with the web font's x-height scales the fallback so its small letters are as tall as the
// web font's; `from-font` cannot do it, because during the swap the first available font is the fallback itself and `from-font` reads its
// own x-height (checked in Chromium: the line is as wide with `from-font` as with no adjustment). So the build reads the x-height and the units per em
// from the font file (`fontkit`, any font from any source) and writes the number: `font-size-adjust: <x-height / em>` on the element that sets the
// typeface (`body`). Nothing is precomputed and no font service is asked.
//
// A self-hosted font the build cannot read, or one that no fallback token follows, stops the build with a message that names the font and its file.
// There is no silent skip and no default kind of font. `fontkit` is a required peer dependency like `@fontsource-variable/roboto`, used at build
// time only and never served.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The fonts the parser reads (the format of the file, not its `format()` hint). */
const READABLE = /\.(woff2?|ttf|otf)(\?|#|$)/i;
const FACE = /@font-face\s*\{[^{}]*\}/g;
const TOKEN = /^var\(\s*--mo-ref-typeface-fallback-(?:sans-serif|serif)\s*\)$/;
/** The custom properties that hold a theme's typefaces (tokens/base/ref.css). */
const TYPEFACES = ['--mo-ref-typeface-plain', '--mo-ref-typeface-brand'];

const unquote = (name) => name.trim().replace(/^(["'])(.*)\1$/, '$2');
const descriptor = (rule, name) => new RegExp(`(?:^|[{;\\s])${name}\\s*:\\s*([^;}]*)`, 'i').exec(rule)?.[1]?.trim();

/** The first file of a face's `src` (a `url()`), as the address in the stylesheet, or undefined for a face with no file. @param {string} rule */
function fileOf(rule) {
  const src = descriptor(rule, 'src') ?? '';
  const urls = [...src.matchAll(/url\(\s*(["']?)([^)"']+)\1\s*\)/g)].map((m) => m[2]);
  return urls.find((u) => READABLE.test(u)) ?? urls[0];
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

/** The self-hosted families of a stylesheet and the face of each that covers basic Latin: `Map<family, rule>`. @param {string} css */
function selfHosted(css) {
  const byFamily = new Map();
  for (const rule of css.match(FACE) ?? []) {
    const family = unquote(descriptor(rule, 'font-family') ?? '');
    if (!family || !fileOf(rule)) continue;
    if (!byFamily.has(family) || (coversLatin(rule) && !coversLatin(byFamily.get(family)))) byFamily.set(family, rule);
  }
  return byFamily;
}

/** The stack of each typeface custom property the stylesheet declares, outside the `@font-face` rules, as its items: `Map<name, string[]>`. The last
 * declaration of a name wins, as in the cascade of one `:root`. @param {string} css */
function stacks(css) {
  const out = new Map();
  for (const part of css.split(FACE))
    for (const [, name, value] of part.matchAll(/(--mo-ref-typeface-(?:plain|brand))\s*:([^;{}]*)/g))
      out.set(
        name,
        value
          .replace(/!important\s*$/i, '')
          .split(/,(?![^(]*\))/)
          .map((item) => item.trim())
          .filter(Boolean),
      );
  return out;
}

/** The ratio of a font's small letters to its em, `font-size-adjust`'s number, read from its file. Throws a message that names the font and the
 * file when the file cannot be read. @param {string} family @param {string} file @param {Uint8Array | undefined} bytes
 * @param {(bytes: Uint8Array) => { xHeight: number, unitsPerEm: number } | undefined} metricsOf */
export function xHeightRatio(family, file, bytes, metricsOf) {
  const unreadable = (why) =>
    new Error(
      `The build cannot read the self-hosted font "${family}" (${file}): ${why}. It needs the x-height of the font to keep the page from moving when the font arrives.`,
    );
  if (!bytes) throw unreadable('the file is missing');
  let font;
  try {
    font = metricsOf(bytes);
  } catch (error) {
    throw unreadable(error.message);
  }
  if (!font || !(font.unitsPerEm > 0) || !(font.xHeight > 0)) throw unreadable('the file has no x-height');
  return Math.round((font.xHeight / font.unitsPerEm) * 1000) / 1000;
}

/** The stylesheet with `font-size-adjust` for its page's typeface, or the same text when it declares no typeface of a self-hosted font. Throws, naming
 * the font and its file, when a self-hosted font in a typeface cannot be read or is not followed by a fallback token (`var(--mo-ref-typeface-fallback-sans-serif)`
 * or `-serif`). @param {string} css @param {(address: string) => Uint8Array | undefined} load the bytes of a font file, by its address in the stylesheet
 * @param {(bytes: Uint8Array) => { xHeight: number, unitsPerEm: number } | undefined} metricsOf `fontMetrics()` */
export function withFontSizeAdjust(css, load, metricsOf) {
  const faces = selfHosted(css);
  const ratios = new Map();
  for (const [name, items] of stacks(css)) {
    const at = items.findIndex((item) => faces.has(unquote(item)));
    if (at < 0) continue;
    const family = unquote(items[at]);
    const file = fileOf(faces.get(family));
    if (!TOKEN.test(items[at + 1] ?? ''))
      throw new Error(
        `The self-hosted font "${family}" (${file}) in ${name} is not followed by a fallback token. Write "${family}", var(--mo-ref-typeface-fallback-sans-serif) (or -serif).`,
      );
    ratios.set(name, xHeightRatio(family, file, load(file), metricsOf));
  }
  // the page's text is set in the plain typeface (`body`, base.css); `font-size-adjust` is inherited
  const ratio = ratios.get(TYPEFACES[0]);
  if (ratio === undefined) return css;
  return `${css}body{font-size-adjust:${ratio}}`;
}

/** What a font file is read with: `fontkit`, a required peer dependency. A failure to load it is an error. @returns {Promise<(bytes: Uint8Array) => { xHeight: number, unitsPerEm: number } | undefined>} */
export async function fontMetrics() {
  const { create } = await import('fontkit');
  return (bytes) => {
    const font = create(Buffer.from(bytes));
    if (!font || font.fonts) return undefined; // a collection is not a web font
    return { xHeight: font['OS/2']?.xHeight, unitsPerEm: font.unitsPerEm };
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
