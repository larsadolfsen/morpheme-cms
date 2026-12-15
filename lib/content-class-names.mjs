export const CLASS_NAMES_SINCE = '0.19.0';

export const CLASS_NAMES = {
  'body-small': 'mo-type-body-small',
  'body-medium': 'mo-type-body-medium',
  'body-large': 'mo-type-body-large',
  'label-medium': 'mo-type-label-medium',
  'block-eyebrow': 'mo-type-label-medium',
  'color-accent': 'mo-has-accent-color',
  'color-muted': 'mo-has-muted-color',
  prose: 'mo-prose',
  'not-prose': 'mo-is-not-prose',
};

export const CLASS_NAMES_M3_SINCE = '0.19.6';

export const CLASS_NAMES_M3 = {};

const FORMER = Object.fromEntries(
  Object.entries(CLASS_NAMES)
    .filter(([old]) => old !== 'block-eyebrow')
    .map(([old, now]) => [now, old]),
);

const FORMER_M3 = Object.fromEntries(Object.entries(CLASS_NAMES_M3).map(([old, now]) => [now, old]));

const TAG = /<[A-Za-z][^<>]*>/g;
const CLASS = /(\sclass\s*=\s*\\?)(["'])(.*?)(\\?)\2/;
const INLINE_CODE = /(``[^`]*``|`[^`]*`)/;

const inTag = (tag, names) =>
  tag.replace(CLASS, (_, before, quote, value, back) => {
    const tokens = value.split(/(\s+)/).map((t) => (Object.hasOwn(names, t) ? names[t] : t));
    return `${before}${quote}${tokens.join('')}${back}${quote}`;
  });

const hasName = (source, names) => Object.keys(names).some((old) => source.includes(old));

const attrEscape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrUnescape = (s) =>
  s
    .replace(/&quot;|&#34;|&#x22;/gi, '"')
    .replace(/&lt;|&#60;|&#x3c;/gi, '<')
    .replace(/&gt;|&#62;|&#x3e;/gi, '>')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&amp;|&#38;|&#x26;/gi, '&');

function inValue(value, names) {
  if (typeof value === 'string') return rewrite(value, names);
  if (Array.isArray(value)) {
    const next = value.map((v) => inValue(v, names));
    return next.some((v, i) => v !== value[i]) ? next : value;
  }
  if (value && typeof value === 'object') {
    const next = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, inValue(v, names)]));
    return Object.keys(next).some((k) => next[k] !== value[k]) ? next : value;
  }
  return value;
}

function inProps(line, names) {
  if (!line.includes('data-props=')) return line;
  return line.replace(/(\sdata-props=")([^"]*)(")/g, (all, open, raw, close) => {
    let props;
    try {
      props = JSON.parse(attrUnescape(raw));
    } catch {
      return all;
    }
    const next = inValue(props, names);
    return next === props ? all : `${open}${attrEscape(JSON.stringify(next))}${close}`;
  });
}

function rewrite(markdown, names) {
  const source = String(markdown ?? '');
  if (!hasName(source, names)) return source;
  let fence = null;
  return source
    .split('\n')
    .map((line) => {
      const f = line.match(/^ {0,3}(`{3,}|~{3,})/);
      if (f) fence = fence ? (f[1][0] === fence[0] && f[1].length >= fence.length ? null : fence) : f[1];
      if (fence || f) return line;
      return inProps(line, names)
        .split(INLINE_CODE)
        .map((part, i) => (i % 2 ? part : part.replace(TAG, (tag) => inTag(tag, names))))
        .join('');
    })
    .join('\n');
}

/** A text with its old class names written as the new ones. @param {string} markdown */
export const migrateClassNames = (markdown) => rewrite(rewrite(markdown, CLASS_NAMES), CLASS_NAMES_M3);

/** A text with the new class names written as the ones before them (the undo of an update). @param {string} markdown */
export const revertClassNames = (markdown) => rewrite(rewrite(markdown, FORMER_M3), FORMER);

/** A markdown file (collection entry or page): the body and any markdown in the front matter; only `class` attributes change. @param {string} file */
export const migrateClassNamesFile = (file) => migrateClassNames(file);
/** @param {string} file */
export const revertClassNamesFile = (file) => revertClassNames(file);

function json(text, names) {
  const source = String(text ?? '');
  if (!hasName(source, names)) return source;
  let value;
  try {
    value = JSON.parse(source);
  } catch {
    return source;
  }
  const next = inValue(value, names);
  if (next === value) return source;
  return JSON.stringify(next, null, 2) + (source.includes('\r\n') ? '\r\n' : '\n');
}

/** A data file (`src/data/**\/*.json`) with the class names in its string values written as the new ones: parsed and written again with two spaces
 * and a line ending, as the editor writes it; the text itself when nothing changes or it is not JSON. @param {string} text */
export const migrateClassNamesJson = (text) => json(json(text, CLASS_NAMES), CLASS_NAMES_M3);
/** @param {string} text */
export const revertClassNamesJson = (text) => json(json(text, FORMER_M3), FORMER);

/** Whether an update from `from` to `to` crosses a version that rewrites content (0.19.0, 0.19.6): the one that reads only the new names. @param {(a: string, b: string) => number} compare */
export const crossesClassNames = (from, to, compare) =>
  [CLASS_NAMES_SINCE, CLASS_NAMES_M3_SINCE].some((since) => compare(to, since) >= 0 && compare(from, since) < 0);

const kind = (path) => (/\.json$/i.test(path) ? 'json' : /\.(md|mdx|markdown)$/i.test(path) ? 'md' : null);
/** Whether a site file holds markdown the editor writes (`.md`, `.mdx`, `.json`). @param {string} path */
export const holdsMarkdown = (path) => kind(path) !== null;
/** A site file by its extension; other files come back as they are. @param {string} path @param {string} text */
export const migrateClassNamesPath = (path, text) =>
  kind(path) === 'json' ? migrateClassNamesJson(text) : kind(path) === 'md' ? migrateClassNames(text) : text;
/** @param {string} path @param {string} text */
export const revertClassNamesPath = (path, text) =>
  kind(path) === 'json' ? revertClassNamesJson(text) : kind(path) === 'md' ? revertClassNames(text) : text;
