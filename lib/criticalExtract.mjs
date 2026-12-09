// The critical CSS of a built page, made by beasties (https://github.com/danielroe/beasties): the rules of the page's stylesheets that
// match its markup, with the layer order, the custom properties and the fonts they need. Kept apart from lib/criticalCss.mjs
// so another extractor fits the same function; when beasties cannot be loaded the pages keep their plain stylesheet link.

/** A selector that starts with `:is(` or `:where(`: after the start of the sheet, a `{`, a `}` or a `,`. */
const LEADING_MATCHES_ANY = /(^|[{},;])(\s*):(is|where)\(/g;

/** The extractor for a built site in a folder, or `undefined` when beasties is not there. @param {string} root */
export async function beastiesExtractor(root) {
  let Beasties;
  try {
    ({ default: Beasties } = await import('beasties'));
  } catch {
    return undefined;
  }
  // Beasties cannot test a selector that starts with `:is(a, b)` or `:where(a, b)`: it strips the pseudo-class, nothing is left and the rule
  // is dropped, however much of the page it styles (the padding of a two-line list item). Each such selector starts with `*` while Beasties
  // reads the sheet, which matches every element, so the rule is kept for `dropAbsentSelectors` to judge, and the `*` is taken off again.
  class Reader extends Beasties {
    async readFile(filename) {
      return (await super.readFile(filename)).replace(LEADING_MATCHES_ANY, '$1$2*:$3(');
    }
  }
  // Nothing is moved or removed: the stylesheet stays whole (pruneSource: false) and the link is left to lib/criticalCss.mjs (preload: false).
  const beasties = new Reader({
    path: root,
    publicPath: '/',
    preload: false,
    pruneSource: false,
    inlineThreshold: 0,
    minimumExternalSize: 0,
    logLevel: 'silent',
  });
  return async ({ html: whole }) => {
    const html = firstScreen(whole);
    const out = await beasties.process(html);
    const had = new Set([...html.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/g)].map((m) => m[0]));
    const made = [...out.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].filter((m) => !had.has(m[0]));
    return dropAbsentSelectors(made.map((m) => m[1].replace(/\*:(is|where)\(/g, ':$1(')).join(''), classesOf(html));
  };
}

/** The items of a stylesheet or of a block's body: each is a declaration or statement (`{ head }`, ended by `;`) or a block
 * (`{ head, body }`, the text before `{` and the items inside). Strings and parentheses (a `url(data:…;base64,…)`) are kept whole.
 * @param {string} css @returns {{ head: string, body?: any[] }[]} */
export function parseItems(css) {
  const items = [];
  let depth = 0;
  let paren = 0;
  let quote = '';
  let start = 0;
  let open = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (depth === 0 && ch === '(') paren++;
    else if (depth === 0 && ch === ')') paren--;
    else if (ch === '{' && paren === 0) {
      if (depth++ === 0) open = i;
    } else if (ch === '}' && paren === 0 && --depth === 0) {
      items.push({ head: css.slice(start, open).trim(), body: parseItems(css.slice(open + 1, i)) });
      start = i + 1;
    } else if (ch === ';' && depth === 0 && paren === 0) {
      if (css.slice(start, i).trim()) items.push({ head: css.slice(start, i).trim() });
      start = i + 1;
    }
  }
  if (css.slice(start).trim()) items.push({ head: css.slice(start).trim() });
  return items;
}

const NAME = /--[\w-]+/g;
const names = (text) => text.match(NAME) ?? [];
const isCustom = (item) => !item.body && item.head.startsWith('--');
const isProperty = (item) => item.body && /^@property\s/.test(item.head);
/** The text of items made by {@link parseItems}. @param {{ head: string, body?: any[] }[]} items @returns {string} */
export function printItems(items) {
  return items.map((item) => (item.body ? `${item.head}{${printItems(item.body).replace(/;$/, '')}}` : `${item.head};`)).join('');
}

/** The critical CSS without the custom properties and `@property` rules the kept rules never read. The extractor keeps every `:root` and
 * section-colour block whole (it cannot tell which `var(--…)` the page needs): 1,482 tokens and 206 `@property` rules on the demo, 80 KB for
 * the ones the first screen never reads. A property is read when any other declaration value, selector or at-rule prelude names it, or a
 * property that is read does (a token that reads another); the full sheet, loaded right after, declares all of them again.
 * @param {string} css */
export function pruneCustomProperties(css) {
  const items = parseItems(css);
  const readBy = new Map(); // a custom property's name -> the names its declarations read
  const read = new Set();
  const collect = (list) => {
    for (const item of list) {
      if (isProperty(item)) continue;
      if (!item.body) {
        const colon = item.head.indexOf(':');
        const value = colon < 0 ? '' : item.head.slice(colon + 1);
        if (isCustom(item)) {
          const name = item.head.slice(0, colon).trim();
          readBy.set(name, [...(readBy.get(name) ?? []), ...names(value)]);
        } else for (const n of names(item.head)) read.add(n);
      } else {
        for (const n of names(item.head)) read.add(n);
        collect(item.body);
      }
    }
  };
  collect(items);
  const used = new Set();
  const queue = [...read];
  while (queue.length) {
    const name = queue.pop();
    if (used.has(name)) continue;
    used.add(name);
    queue.push(...(readBy.get(name) ?? []));
  }
  const keep = (list) =>
    list.flatMap((item) => {
      if (isProperty(item)) return used.has(item.head.replace(/^@property\s+/, '').trim()) ? [item] : [];
      if (!item.body) return isCustom(item) && !used.has(item.head.slice(0, item.head.indexOf(':')).trim()) ? [] : [item];
      const body = keep(item.body);
      // A layer block stays even when empty: the order of the layers is the order they first appear in.
      return body.length || /^@layer\b/.test(item.head) ? [{ ...item, body }] : [];
    });
  return printItems(keep(items));
}

const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const INERT = new Set(['script', 'style', 'template', 'noscript']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

/** How many of `<main>`'s first children the first screen holds: a section of the demo is about one screen at 390 px, the next is the safety. */
export const FIRST_SECTIONS = 2;
/** How far down the page the critical CSS is found for, in px: a screen of a computer, with some to spare. */
export const FOLD = 800;
/** What a page's header takes above its content, in px. */
const HEADER = 160;

/** The elements of a page's body in document order, as `{ name, attrs, depth, start, openEnd, end }` (`openEnd` is after the opening tag, `end` after the closing tag).
 * @param {string} html */
function elementsOf(html) {
  const lower = html.toLowerCase();
  const found = [];
  const open = [];
  TAG.lastIndex = Math.max(html.search(/<body\b/i), 0);
  for (let m; (m = TAG.exec(html));) {
    if (!m[2]) continue;
    const name = m[2].toLowerCase();
    if (m[1]) {
      const at = open.findLastIndex((el) => el.name === name);
      if (at < 0) continue;
      for (const el of open.splice(at)) el.end = m.index + (el.name === name ? m[0].length : 0);
      continue;
    }
    const el = { name, attrs: m[3], depth: open.length, start: m.index, openEnd: m.index + m[0].length, end: m.index + m[0].length };
    found.push(el);
    if (m[3].endsWith('/') || VOID.has(name)) continue;
    if (RAW.has(name)) {
      const close = lower.indexOf(`</${name}`, TAG.lastIndex);
      if (close < 0) break;
      el.end = html.indexOf('>', close) + 1;
      TAG.lastIndex = el.end;
    } else open.push(el);
  }
  for (const el of open) el.end = html.length;
  return found;
}

/** A guess of the height of some markup in px, on the low side (what is kept is a little too much, never too little): a hidden part has none,
 * 70 characters make a line of 24 px, an image is as high as a phone's text column (358 px) makes it from its `width` and `height`
 * (160 px when it has none), at most 640 px of images in one part (a carousel's images stand side by side; a grid's go on for pages).
 * @param {string} markup */
function heightOf(markup) {
  if (/^<[^>]*\shidden\b/i.test(markup)) return 0;
  const text = markup
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim().length;
  let media = 0;
  for (const [tag] of markup.matchAll(/<(img|video|iframe|canvas)\b[^>]*>/gi)) {
    const w = Number(/\swidth="(\d+)"/i.exec(tag)?.[1]);
    const h = Number(/\sheight="(\d+)"/i.exec(tag)?.[1]);
    media += w && h ? Math.round((358 * h) / w) : 160;
  }
  return Math.max(48, Math.ceil(text / 70) * 24 + Math.min(media, 640) + 16);
}

/** The page as its first screen shows it: the markup the critical CSS is found for. The extractor matches rules against the whole
 * document, so a page with a footer, a menu sheet, dialogs and twelve sections inlined the rules of all of them (566 KB on the demo's home
 * page). Left out: a `<dialog>` that is not open, a `<template>`, what is `popover`, or `hidden` outside `<main>` (left as an empty hidden element, so the rule for `[hidden]` stays); a `hidden` part of the content stays, a script shows it (the carousel's buttons), what a collapsed control (`aria-expanded="false"`) owns (never painted before a click; it keeps its own tag, so the rules that hide it stay, and loses its content), every part of the content after the first
 * {@link FOLD} px of estimated height, and the footer of a page that has such parts (a short page shows it on the first screen).
 * What is left out is styled by the full sheet, which loads right after; it is below the fold or hidden until then.
 * @param {string} html */
export function firstScreen(html) {
  const els = elementsOf(html);
  const cut = [];
  const parts = (parent) =>
    els.filter((el) => el.depth === parent.depth + 1 && el.start > parent.start && el.end <= parent.end && !INERT.has(el.name));
  // The page's content: `<main>`, and while it holds only a few parts, the biggest of them (an `<article>` and a related list, a header and a body).
  const main = els.find((el) => el.name === 'main');
  let sections = main ? parts(main) : [];
  while (sections.length && sections.length <= FIRST_SECTIONS)
    sections = parts(sections.reduce((big, el) => (el.end - el.start > big.end - big.start ? el : big)));
  // Parts are kept in order until their estimated height reaches the fold; no browser runs at build time, so the height is a guess
  // taken on the wide side (long lines, so short parts), which keeps more of the page, never less.
  const late = [];
  let height = HEADER;
  for (const part of sections) {
    if (height >= FOLD) late.push(part);
    height += heightOf(html.slice(part.start, part.end));
  }
  // What a collapsed control owns (`aria-expanded="false" aria-controls="menu-0"`) is not painted until it is opened.
  const closed = new Set();
  for (const el of els) {
    if (!/\saria-expanded\s*=\s*["']?false/i.test(el.attrs)) continue;
    for (const id of /\saria-controls\s*=\s*"([^"]*)"/i.exec(el.attrs)?.[1].split(/\s+/) ?? []) closed.add(id);
  }
  for (const el of els) {
    if (closed.has(/\sid\s*=\s*"([^"]*)"/i.exec(el.attrs)?.[1]))
      cut.push({ ...el, stub: `${html.slice(el.start, el.openEnd)}</${el.name}>` });
    else if (
      /(^|\s)popover(\s|=|$)/i.test(el.attrs) ||
      (/(^|\s)hidden(\s|=|$)/i.test(el.attrs) && !(main && el.start > main.start && el.end <= main.end))
    )
      cut.push({ ...el, stub: '<div hidden></div>' });
    else if (el.name === 'template' || (el.name === 'dialog' && !/\sopen\b/i.test(el.attrs))) cut.push(el);
    else if (el.name === 'footer' && el.depth === (main?.depth ?? 0) && (late.length || height >= FOLD)) cut.push(el);
  }
  cut.push(...late);
  let out = '';
  let at = 0;
  for (const el of cut.sort((a, b) => a.start - b.start)) {
    if (el.start < at) continue;
    out += html.slice(at, el.start) + (el.stub ?? '');
    at = el.end;
  }
  return out + html.slice(at);
}

/** The class names and the tags the markup of a page uses. @param {string} html @returns {Set<string>} classes as `.name`, tags as `name` */
export function classesOf(html) {
  const classes = new Set(['html', 'head', 'body']);
  for (const m of html.matchAll(/<([a-zA-Z][\w:-]*)/g)) classes.add(m[1].toLowerCase());
  for (const m of html.matchAll(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    for (const name of (m[1] ?? m[2]).split(/\s+/)) if (name) classes.add(`.${name}`);
  return classes;
}

/** The parts of a selector list, split at the commas outside parentheses and brackets. @param {string} list */
function listOf(list) {
  const parts = [];
  let depth = 0;
  let start = 0;
  let quote = '';
  for (let i = 0; i < list.length; i++) {
    const ch = list[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(list.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(list.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Whether a selector can match in a page with these classes and tags: every class and tag it needs is there, and every `:is()` or
 * `:where()` in it has an alternative that can match. What it cannot judge (ids, attributes, other pseudo-classes, `:not()`) can match.
 * @param {string} selector @param {Set<string>} names from {@link classesOf} */
export function canMatch(selector, names) {
  let start = true; // at the start of a compound selector, where a tag name may stand
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    const at = start;
    start = false;
    if (ch === '\\') i++;
    else if (/[\s>+~]/.test(ch)) start = true;
    else if (ch === '[') i = selector.indexOf(']', i) < 0 ? selector.length : selector.indexOf(']', i);
    else if (ch === '.') {
      const name = /^(?:[\w-]|\\.)+/.exec(selector.slice(i + 1))?.[0] ?? '';
      if (name && !name.includes('\\') && !names.has(`.${name}`)) return false;
      i += name.length;
    } else if (at && /[a-zA-Z]/.test(ch)) {
      const tag = /^[\w-]+/.exec(selector.slice(i))[0];
      if (!names.has(tag.toLowerCase())) return false;
      i += tag.length - 1;
    } else if (ch === ':') {
      const m = /^:{1,2}([\w-]+)\(/.exec(selector.slice(i));
      if (!m) continue;
      const open = i + m[0].length;
      let depth = 1;
      let end = open;
      while (end < selector.length && depth) {
        if (selector[end] === '(') depth++;
        else if (selector[end] === ')') depth--;
        end++;
      }
      if (/^(is|where|matches|-webkit-any)$/i.test(m[1]) && !listOf(selector.slice(open, end - 1)).some((alt) => canMatch(alt, names)))
        return false;
      i = end - 1;
    }
  }
  return true;
}

/** The rules whose selector can match the page, each with only the alternatives that can. The extractor keeps a rule whose `:is()`
 * or `:where()` it cannot evaluate: `:root,:is(:where(.mo-text-section).mo-is-primary,…)>*` came on every page, section colours or not.
 * @param {string} css @param {Set<string>} classes */
export function dropAbsentSelectors(css, classes) {
  const filter = (items) =>
    items.flatMap((item) => {
      if (!item.body) return [item];
      if (item.head.startsWith('@')) {
        if (/^@(keyframes|font-face|property|position-try|page)\b/.test(item.head)) return [item];
        const body = filter(item.body);
        return body.length || /^@layer\b/.test(item.head) ? [{ ...item, body }] : [];
      }
      const heads = listOf(item.head).filter((alt) => canMatch(alt, classes));
      return heads.length ? [{ ...item, head: heads.join(',') }] : [];
    });
  return printItems(filter(parseItems(css)));
}
