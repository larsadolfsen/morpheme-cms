const PAGE_WITH_THEME = /^(:root|html)(?:\[data-[^\]]*\]|:not\((?:[^()]|\([^()]*\))*\))+/;
const NEEDS_A_VISITOR = /^(?:hover|active|focus|focus-visible|focus-within|user-valid|user-invalid)$/;
const MATCHED = /^(?:root|empty|checked|disabled|enabled|first-child|first-of-type|nth-child|nth-of-type)$/;
const SET_AS_PROPERTY = { checked: 'checked', disabled: 'disabled', enabled: 'disabled' };

const NEAR = 500;

/** What a page's scripts set on its elements after the page is parsed, so the markup the extractor reads lacks it: classes (`classList.add`,
 * `remove`, `toggle`, `replace`) and attributes (`setAttribute`, `toggleAttribute`, `dataset`, `.checked =`, `.disabled =`). Read from the text of the scripts, whatever the
 * element. The classes of an element a script builds (`className =`) are none of these: it is not on the page before the script runs, and the rules
 * of its classes are for the sheet that loads after.
 * `near` keeps the text around each place that sets a state, to see what it sets it on.
 * @param {string} js @returns {{ classes: Set<string>, attributes: Set<string>, near: Map<string, string> }} */
export function scriptStates(js) {
  const classes = new Set();
  const attributes = new Set();
  const near = new Map();
  const note = (key, index) => near.set(key, `${near.get(key) ?? ''}\n${js.slice(Math.max(0, index - NEAR), index + NEAR)}`);
  const words = (text, index) => {
    for (const [, , value] of text.matchAll(/(["'`])((?:\\.|(?!\1).)*?)\1/g))
      for (const name of value.split(/\s+/))
        if (/^[\w-]+$/.test(name)) {
          classes.add(name);
          note(`.${name}`, index);
        }
  };
  for (const m of js.matchAll(/\.classList\s*\.\s*(?:add|remove|toggle|replace)\s*\(([^)]*)\)/g)) words(m[1], m.index);
  for (const m of js.matchAll(/\.(?:setAttribute|toggleAttribute)\s*\(\s*(["'`])([\w:-]+)\1/g)) {
    if (m[2] === 'class') continue;
    attributes.add(m[2]);
    note(m[2], m.index);
  }
  for (const m of js.matchAll(/\.dataset\.(\w+)/g)) {
    const name = `data-${m[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    attributes.add(name);
    note(name, m.index);
  }
  for (const m of js.matchAll(/\.(checked|disabled)\s*=(?!=)/g)) {
    attributes.add(m[1]);
    note(m[1], m.index);
  }
  return { classes, attributes, near };
}

/** The `data-` attributes of the elements that have each class. @param {string} html @returns {Map<string, Set<string>>} */
function markedClasses(html) {
  const marked = new Map();
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    const classes = /\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/.exec(tag);
    const data = [...tag.matchAll(/\s(data-[\w-]+)(?=[=\s>/])/g)].map((m) => m[1]);
    if (!classes || !data.length) continue;
    for (const name of (classes[1] ?? classes[2]).split(/\s+/)) if (name) marked.set(name, new Set([...(marked.get(name) ?? []), ...data]));
  }
  return marked;
}

/** The states of {@link scriptStates} the markup does not have: what is in it is matched as it is, and a script that turns it later (a pressed
 * button, an open menu) acts on a user's event, after the first paint. @param {{ classes: Set<string>, attributes: Set<string> }} states
 * @param {string} html */
export function absentFrom(states, html) {
  const names = classesOf(html);
  const attributes = new Set(
    [...html.matchAll(/<[a-z][^>]*>/gi)].flatMap((tag) => [...tag[0].matchAll(/\s([\w:-]+)(?=[=\s>/])/g)].map((m) => m[1])),
  );
  return {
    classes: new Set([...states.classes].filter((name) => !names.has(name))),
    attributes: new Set([...states.attributes].filter((name) => !attributes.has(name))),
    near: states.near,
    marked: markedClasses(html),
  };
}

/** The text of the scripts a page runs: its inline scripts, the module files it names and the files those import.
 * @param {string} html @param {(path: string) => string | undefined | Promise<string | undefined>} read a built file of the site, by its address
 * @param {Map<string, string>} files the files read so far, by path (kept for the next page) */
export async function scriptsOf(html, read, files) {
  let text = '';
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script(?:[\s/][^>]*)?>/gi))
    if (!/\ssrc=|type="(?!module)/.test(attrs)) text += `${body}\n`;
  const queue = [...html.matchAll(/<script\b[^>]*\ssrc="(\/[^"?#]+\.m?js)[^"]*"/gi)].map((m) => m[1]);
  const seen = new Set();
  while (queue.length) {
    const path = queue.pop();
    if (seen.has(path)) continue;
    seen.add(path);
    if (!files.has(path)) files.set(path, (await read(path)) ?? '');
    const js = files.get(path);
    text += `${js}\n`;
    for (const [, from] of js.matchAll(/(?:\bimport\s*\(?|\bfrom)\s*["'](\.{1,2}\/[^"']+\.m?js)["']/g))
      queue.push(new URL(from, new URL(path, 'https://site.invalid')).pathname);
  }
  return text;
}

/** Whether a script that sets the class or attribute `key` can set it on what the compound selector around `at` names: it can when the
 * compound names no other class, or the script's text around that place names one of them (or a `data-` attribute of an element that has it).
 * @param {string} key @param {string} selector @param {number} at @param {{ near: Map<string, string>, marked: Map<string, Set<string>> }} states */
function setOn(key, selector, at, states) {
  let from = at;
  while (from > 0 && !/[\s>+~,]/.test(selector[from - 1])) from--;
  let to = at;
  for (let d = 0; to < selector.length && (d > 0 || !/[\s>+~,]/.test(selector[to])); to++)
    d += selector[to] === '(' ? 1 : selector[to] === ')' ? -1 : 0;
  const others = [...selector.slice(from, to).matchAll(/\.([\w-]+)/g)].map((m) => m[1]).filter((name) => `.${name}` !== key);
  const text = states.near.get(key) ?? '';
  return (
    !others.length ||
    others.some((name) => text.includes(name) || [...(states.marked.get(name) ?? [])].some((attribute) => text.includes(`[${attribute}`)))
  );
}

/** Where the parenthesis that opens before `from` closes, past it. @param {string} text @param {number} from */
function closing(text, from) {
  let depth = 1;
  let i = from;
  for (; i < text.length && depth; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '(') depth++;
    else if (text[i] === ')') depth--;
  }
  return i;
}

/** `+:is(.a,.b)` as `+.a` and `+.b`: css-select answers no to `:is` or `:where` in a `:has` that looks at siblings. @param {string} alternative */
function spread(alternative) {
  const found = /^([+~])\s*:(?:is|where)\(([^()]*)\)$/.exec(alternative);
  const list = found ? listOf(found[2]) : [];
  return list.length && !list.some((one) => /[\s>+~]/.test(one)) ? list.map((one) => found[1] + one) : [alternative];
}

/** The selector to match against the markup to know whether a rule applies at the first paint, or `null` when it cannot: it needs a
 * visitor (`:hover`, `:focus-visible`) or a page change (`::view-transition-*`). What a script sets ({@link scriptStates}), a
 * pseudo-element, the theme on the page element and a pseudo-class the markup cannot answer (`:popover-open`, `:dir()`, and `:last-child`
 * and its like, since the markup is cut where the first screen ends) match anything.
 * @param {string} selector @param {{ classes: Set<string>, attributes: Set<string>, near: Map<string, string>, marked: Map<string, Set<string>> }} states
 * @returns {string | null} */
export function atFirstPaint(selector, states) {
  selector = selector.replace(PAGE_WITH_THEME, '$1');
  let out = '';
  const anything = () => {
    if (/(^|[\s>+~])$/.test(out)) out += '*';
  };
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (ch === '\\') {
      out += selector.slice(i, i + 2);
      i++;
    } else if (ch === '[') {
      let end = i;
      for (let quote = ''; end < selector.length; end++) {
        const c = selector[end];
        if (quote) quote = c === quote ? '' : quote;
        else if (c === '"' || c === "'") quote = c;
        else if (c === ']') break;
      }
      const name = /^\[\s*([\w:-]+)/.exec(selector.slice(i))?.[1];
      if (name && states.attributes.has(name) && setOn(name, selector, i, states)) anything();
      else out += selector.slice(i, end + 1);
      i = end;
    } else if (ch === '.') {
      const name = /^[\w-]+/.exec(selector.slice(i + 1))?.[0];
      if (name && states.classes.has(name) && setOn(`.${name}`, selector, i, states)) {
        anything();
        i += name.length;
      } else out += ch;
    } else if (ch === ':') {
      const [all, colons, name, open] = /^(::?)([\w-]+)(\()?/.exec(selector.slice(i));
      const end = open ? closing(selector, i + all.length) : i + all.length;
      const inner = open ? listOf(selector.slice(i + all.length, end - 1)) : [];
      if (colons === '::' || name === 'before' || name === 'after') {
        if (name.startsWith('view-transition')) return null;
        anything();
      } else if (NEEDS_A_VISITOR.test(name)) return null;
      else if (name === 'is' || name === 'where' || name === 'has') {
        const alternatives = name === 'has' ? inner.flatMap(spread) : inner;
        const can = alternatives.map((alt) => atFirstPaint(alt, states)).filter((alt) => alt !== null);
        if (!can.length) return null;
        if (name === 'has' && can.some((alt) => /^[+~].*:(is|where)\(/.test(alt))) anything();
        else out += `:${name}(${can.join(',')})`;
      } else if (name === 'not' && inner.every((alt) => atFirstPaint(alt, states) === alt)) out += selector.slice(i, end);
      else if (MATCHED.test(name) && !states.attributes.has(SET_AS_PROPERTY[name])) out += selector.slice(i, end);
      else anything();
      i = end - 1;
    } else out += ch;
  }
  return /(^|[\s>+~])$/.test(out) ? `${out}*` : out;
}

/** Whether a selector needs a class outside its parentheses and brackets that the markup does not have, so no search can find it: most of
 * a stylesheet's selectors, told apart without one. @param {string} selector @param {Set<string>} classes */
function lacksClass(selector, classes) {
  if (selector.includes('\\')) return false;
  let bare = selector;
  for (let before = ''; before !== bare;) {
    before = bare;
    bare = bare.replace(/\([^()]*\)|\[[^\]]*\]/g, '');
  }
  return [...bare.matchAll(/\.([\w-]+)/g)].some((m) => !classes.has(m[1]));
}

/** The style rules of a stylesheet that apply to some markup at the first paint, each with the selectors of its list that do. The
 * `@font-face` and `@keyframes` rules are left out ({@link neededAtRules} in criticalCss.mjs adds the ones needed). Reads no files.
 * @param {any[]} sheet the stylesheet's items ({@link parseItems}) @param {string} html the markup to match
 * @param {{ classes: Set<string>, attributes: Set<string>, near: Map<string, string> }} scripts what the page's scripts set ({@link scriptStates})
 * @param {{ parseDocument: Function, selectOne: Function }} libraries htmlparser2 and css-select */
export function criticalRules(sheet, html, scripts, { parseDocument, selectOne }) {
  const states = absentFrom(scripts, html);
  const classes = classesOf(html);
  const { children } = parseDocument(html);
  const applies = (selector) => {
    const test = atFirstPaint(selector, states);
    if (test === null || lacksClass(test, classes)) return false;
    try {
      return selectOne(test, children) !== null;
    } catch {
      return true;
    }
  };
  const walk = (items) =>
    items.flatMap((item) => {
      if (!item.body) return [item];
      if (item.head.startsWith('@')) {
        if (/^@(font-face|keyframes)\b/.test(item.head)) return [];
        const body = walk(item.body);
        return body.length || /^@layer\b/.test(item.head) ? [{ ...item, body }] : [];
      }
      const heads = listOf(item.head).filter(applies);
      return heads.length ? [{ ...item, head: heads.join(',') }] : [];
    });
  return printItems(walk(sheet));
}

/** The extractor for a built site; rejects when its libraries are not there. It runs in the build and in the Worker that draws a page. */
export async function pageExtractor() {
  const [{ parseDocument }, { selectOne }] = await Promise.all([import('htmlparser2'), import('css-select')]);
  const files = new Map();
  const sheets = new Map();
  return async ({ html, css, read }) => {
    if (!sheets.has(css)) sheets.set(css, parseItems(css));
    return criticalRules(sheets.get(css), firstScreen(html), scriptStates(await scriptsOf(html, read, files)), {
      parseDocument,
      selectOne,
    });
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
  const readBy = new Map();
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
      return body.length || /^@layer\b/.test(item.head) ? [{ ...item, body }] : [];
    });
  return printItems(keep(items));
}

const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const INERT = new Set(['script', 'style', 'template', 'noscript', 'link', 'meta']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

export const FIRST_SECTIONS = 2;
export const FOLD = 800;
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

/** The text of some markup: scripts and styles left out, then every tag. Each replace runs until it changes nothing, so markup that two removals
 * put together (`<scr<script>ipt>`) leaves no tag behind. The end tag is `</script` followed by a space, `/` or `>` and whatever else up to `>`.
 * @param {string} markup */
export function textOf(markup) {
  const without = (text, pattern) => {
    for (let before = ''; before !== text;) {
      before = text;
      text = text.replace(pattern, '');
    }
    return text;
  };
  return without(without(markup, /<(script|style)\b[\s\S]*?<\/\1(?:[\s/][^>]*)?>/gi), /<[^>]*>/g);
}

/** A guess of the height of some markup in px, on the low side (what is kept is a little too much, never too little): a hidden part has none,
 * 70 characters make a line of 24 px, an image is as high as its `width` and `height` make it, no wider than a phone's text column
 * (358 px), so a logo stays small (160 px when it has none), at most 640 px of images in one part (a carousel's images stand side by side; a grid's go on for pages).
 * @param {string} markup */
function heightOf(markup) {
  if (/^<[^>]*\shidden\b/i.test(markup)) return 0;
  const text = textOf(markup).trim().length;
  let media = 0;
  for (const [tag] of markup.matchAll(/<(img|video|iframe|canvas)\b[^>]*>/gi)) {
    const w = Number(/\swidth="(\d+)"/i.exec(tag)?.[1]);
    const h = Number(/\sheight="(\d+)"/i.exec(tag)?.[1]);
    media += w && h ? Math.round(h * Math.min(1, 358 / w)) : 160;
  }
  return Math.max(48, Math.ceil(text / 70) * 24 + Math.min(media, 640) + 16);
}

/** The page as its first screen shows it: the markup the critical CSS is found for. The extractor matches rules against the whole
 * document, so a page with a footer, a menu sheet, dialogs and twelve sections inlined the rules of all of them (566 KB on the demo's home
 * page). Left out: a `<dialog>` that is not open, a `<template>`, what is `popover`, or `hidden` outside `<main>` (each left as an empty element with that attribute, so the rule for the attribute stays, as for a later part that hides something); a `hidden` part of the content stays, a script shows it (the carousel's buttons), every part of the content after the first
 * {@link FOLD} px of estimated height, and the footer of a page that has such parts (a short page shows it on the first screen).
 * What is left out is styled by the full sheet, which loads right after; it is below the fold or hidden until then.
 * @param {string} html */
export function firstScreen(html) {
  const els = elementsOf(html);
  const cut = [];
  const parts = (parent) =>
    els.filter((el) => el.depth === parent.depth + 1 && el.start > parent.start && el.end <= parent.end && !INERT.has(el.name));
  const main = els.find((el) => el.name === 'main');
  let sections = main ? parts(main) : [];
  while (sections.length && sections.length <= FIRST_SECTIONS)
    sections = parts(sections.reduce((big, el) => (el.end - el.start > big.end - big.start ? el : big)));
  const late = [];
  let height = HEADER;
  for (const part of sections) {
    if (height >= FOLD) late.push(part);
    height += heightOf(html.slice(part.start, part.end));
  }
  for (const el of els) {
    if (/(^|\s)popover(\s|=|$)/i.test(el.attrs)) cut.push({ ...el, stub: '<div popover></div>' });
    else if (/(^|\s)hidden(\s|=|$)/i.test(el.attrs) && !(main && el.start > main.start && el.end <= main.end))
      cut.push({ ...el, stub: '<div hidden></div>' });
    else if (el.name === 'template' || (el.name === 'dialog' && !/\sopen\b/i.test(el.attrs))) cut.push(el);
    else if (el.name === 'footer' && el.depth === (main?.depth ?? 0) && (late.length || height >= FOLD)) cut.push(el);
  }
  for (const el of late) cut.push(/<[^>]*\shidden[\s=>]/i.test(html.slice(el.start, el.end)) ? { ...el, stub: '<div hidden></div>' } : el);
  let out = '';
  let at = 0;
  for (const el of cut.sort((a, b) => a.start - b.start)) {
    if (el.start < at) continue;
    out += html.slice(at, el.start) + (el.stub ?? '');
    at = el.end;
  }
  return out + html.slice(at);
}

/** The class names the markup of a page uses. @param {string} html @returns {Set<string>} */
function classesOf(html) {
  const classes = new Set();
  for (const m of html.matchAll(/\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
    for (const name of (m[1] ?? m[2]).split(/\s+/)) if (name) classes.add(name);
  return classes;
}

/** The parts of a selector list, split at the commas outside parentheses and brackets. @param {string} list */
export function listOf(list) {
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
