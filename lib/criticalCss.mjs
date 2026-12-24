import { pruneCustomProperties } from './criticalExtract.mjs';

export const LOADER = "for(const l of document.querySelectorAll('link[data-mo-css]'))l.media='all'";

const LINK = /<link\b[^>]*>/gi;
const attr = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i').exec(tag)?.[1];

/** The stylesheets of a page that are files of the site (not another address), as `{ tag, href }`. @param {string} html */
export function stylesheetLinks(html) {
  return [...html.matchAll(LINK)]
    .filter(([tag]) => /^stylesheet$/i.test(attr(tag, 'rel') ?? '') && !attr(tag, 'media') && !/\sdata-mo-css\b/.test(tag))
    .map(([tag]) => ({ tag, href: attr(tag, 'href') ?? '' }))
    .filter(({ href }) => href.startsWith('/') && !href.startsWith('//') && /\.css(\?|$)/.test(href));
}

/** The characters a page shows, as a set of code points (the text of its markup, entities decoded). @param {string} html */
export function charactersOf(html) {
  const lower = html.toLowerCase();
  let text = '';
  let i = Math.max(html.search(/<body\b/i), 0);
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      text += html.slice(i);
      break;
    }
    text += html.slice(i, lt);
    const gt = html.indexOf('>', lt);
    if (gt < 0) break;
    const raw = /^<(script|style|template)\b/i.exec(html.slice(lt, gt + 1))?.[1];
    const close = raw ? lower.indexOf(`</${raw.toLowerCase()}`, gt) : -1;
    const end = close < 0 ? -1 : html.indexOf('>', close);
    i = raw && end >= 0 ? end + 1 : gt + 1;
  }
  text = text
    .replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, ' ');
  return new Set([...text].map((c) => c.codePointAt(0)));
}

/** Whether any code point is in a `unicode-range` (`U+20-7F, U+4??`). @param {string} ranges @param {Set<number>} chars */
function inRanges(ranges, chars) {
  return ranges.split(',').some((range) => {
    const m = /U\+([\da-f?]+)(?:-([\da-f]+))?/i.exec(range);
    if (!m) return true;
    const from = parseInt(m[1].replace(/\?/g, '0'), 16);
    const to = m[2] ? parseInt(m[2], 16) : parseInt(m[1].replace(/\?/g, 'f'), 16);
    for (const c of chars) if (c >= from && c <= to) return true;
    return false;
  });
}

/** The at-rules the critical CSS needs whole, whatever the page's markup shows: the `@font-face` of every range the page's text uses
 * (without it the first paint uses the fallback font and the page shifts when the real one arrives; the faces of scripts the page does not
 * use are the full sheet's) and the `@keyframes` an inline rule names. Rules the critical CSS has already are left out.
 * @param {string} css the whole stylesheet @param {string} critical what was found for the page
 * @param {Set<number>} [chars] the page's characters (`charactersOf`); every face when left out */
export function neededAtRules(css, critical, chars) {
  const rules = [...css.matchAll(/@font-face\s*\{[^{}]*\}/g)]
    .map((m) => m[0])
    .filter((rule) => {
      const range = /unicode-range\s*:\s*([^;}]*)/i.exec(rule)?.[1];
      return !chars || !range || inRanges(range, chars);
    });
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g)) {
    if (new RegExp(`animation[^;{}]*[\\s:,]${m[1]}(?![\\w-])`).test(critical)) rules.push(m[0]);
  }
  return rules.filter((rule) => !critical.includes(rule)).join('');
}

export const DRAWN_BY_SCRIPT = /<astro-island\b[^>]*\sclient="only"/i;

/** The page with its critical CSS inline and its stylesheets loaded without blocking, or `undefined` to keep the page as it is: a part
 * only a script draws (`client:only`) is not in the markup, so what it needs cannot be known.
 * @param {string} html @param {(href: string) => string | undefined | Promise<string | undefined>} read the text of a built file, by its address
 * @param {(input: { html: string, css: string, read: typeof read }) => Promise<string | undefined> | string | undefined} extract the critical CSS of a page, from its whole stylesheet */
export async function withCriticalCss(html, read, extract) {
  const links = stylesheetLinks(html);
  if (!links.length || html.includes('<style data-critical>') || DRAWN_BY_SCRIPT.test(html) || !/<\/head\s*>/i.test(html)) return undefined;
  try {
    const css = await Promise.all(links.map(({ href }) => read(href)));
    if (css.some((c) => typeof c !== 'string')) return undefined;
    const sheet = css.join('\n');
    const found = await extract({ html, css: sheet, read });
    if (!found?.trim() || /<\/style/i.test(found)) return undefined;
    const critical = pruneCustomProperties(found + neededAtRules(sheet, found, charactersOf(html)));
    if (/<\/style/i.test(critical)) return undefined;
    let out = html;
    for (const { tag, href } of links) {
      const late = tag.replace(/\s*\/?>$/, ' media="print" data-mo-css>');
      out = out.replace(tag, `${late}<noscript><link rel="stylesheet" href="${href}"></noscript>`);
    }
    const first = out.search(/<link\b[^>]*data-mo-css/i);
    out = `${out.slice(0, first)}<style data-critical>${critical}</style>${out.slice(first)}`;
    return out.replace(/<\/head\s*>/i, `<script>${LOADER}</script></head>`);
  } catch {
    return undefined;
  }
}
