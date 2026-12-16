import rehypeRaw from 'rehype-raw';

const ELEMENTS = new Set(
  (
    'a abbr address article aside audio b bdi bdo blockquote br caption cite code col colgroup data dd del details dfn div dl dt em ' +
    'figcaption figure h1 h2 h3 h4 h5 h6 hr i img input ins kbd li mark ol p picture pre q rp rt ruby s samp section small source ' +
    'span strong sub summary sup table tbody td tfoot th thead time tr u ul var video wbr'
  ).split(' '),
);

const DROPPED = new Set(
  (
    'script style template noscript iframe frame frameset object embed applet svg math textarea select option optgroup button ' +
    'canvas link meta base title head xmp plaintext noembed noframes portal dialog slot'
  ).split(' '),
);

const ALL = ['className', 'id', 'lang', 'dir', 'title', 'ariaLabel', 'ariaLabelledBy', 'ariaDescribedBy', 'ariaHidden'];
const DATA = new Set([
  'dataBlock',
  'dataProps',
  'dataSection',
  'dataPicture',
  'dataAlt',
  'dataWidth',
  'dataAlign',
  'dataLanguage',
  'dataFootnotes',
  'dataFootnoteRef',
  'dataFootnoteBackref',
]);
const DATA_PREFIX = /^dataType[A-Z]/;
const MEDIA = ['src', 'poster', 'controls', 'width', 'height', 'preload', 'loop', 'muted', 'playsInline'];
const ONLY = {
  a: ['href'],
  img: ['src', 'srcSet', 'sizes', 'alt', 'width', 'height', 'loading', 'decoding'],
  source: ['src', 'srcSet', 'sizes', 'type', 'media', 'width', 'height'],
  video: MEDIA,
  audio: MEDIA,
  ol: ['type', 'start', 'reversed'],
  li: ['value'],
  td: ['align', 'colSpan', 'rowSpan', 'headers'],
  th: ['align', 'colSpan', 'rowSpan', 'headers', 'scope'],
  input: ['type', 'checked', 'disabled'],
  col: ['span'],
  colgroup: ['span'],
  blockquote: ['cite'],
  q: ['cite'],
  del: ['cite', 'dateTime'],
  ins: ['cite', 'dateTime'],
  time: ['dateTime'],
  details: ['open'],
  data: ['value'],
  pre: ['tabIndex'],
};

const SCHEME = /^([^/?#:]*):/;
const INVISIBLE = /[\0-\x20\x7f-\xa0\xad\u1680\u180e\u2000-\u200f\u2028-\u202f\u205f\u3000\ufeff]/g;
const LINKS = new Set(['http', 'https', 'mailto', 'tel']);
const FILES = new Set(['http', 'https']);
const TOKEN = /^[\w-]+$/;
const ID = /^(?:user-content-[\w.:-]+|footnote-label)$/;
const COLOR_VALUE = /^[#\w(),.\s%/-]+$/;
const STYLES = new Set([
  'color',
  'background-color',
  'font-style',
  'font-weight',
  'text-decoration',
  'overflow-x',
  'white-space',
  'word-wrap',
  'tab-size',
]);
const STYLE_VARIABLE = /^--shiki-[\w-]+$/;

/** Whether an address is relative or starts with one of the allowed schemes. @param {unknown} value @param {Set<string>} schemes */
const safeAddress = (value, schemes) => {
  if (typeof value !== 'string') return false;
  const scheme = SCHEME.exec(value.replace(INVISIBLE, ''))?.[1];
  return scheme === undefined || schemes.has(scheme.toLowerCase());
};

/** The declarations of a style that only colour and set the type of code, or undefined. @param {unknown} value */
function codeStyle(value) {
  if (typeof value !== 'string') return undefined;
  const kept = [];
  for (const declaration of value.split(';')) {
    const at = declaration.indexOf(':');
    if (at < 0) continue;
    const name = declaration.slice(0, at).trim().toLowerCase();
    const setting = declaration.slice(at + 1).trim();
    if ((STYLES.has(name) || STYLE_VARIABLE.test(name)) && COLOR_VALUE.test(setting)) kept.push(`${name}:${setting}`);
  }
  return kept.length ? kept.join(';') : undefined;
}

/** @param {string} name @param {unknown} value @param {{ tagName: string }} node @param {boolean} inCode */
function cleanProperty(name, value, node, inCode) {
  const tag = node.tagName;
  if (name === 'style') return inCode ? codeStyle(value) : undefined;
  if (DATA.has(name) || DATA_PREFIX.test(name)) return value;
  if (!ALL.includes(name) && !ONLY[tag]?.includes(name)) return undefined;
  if (name === 'className') {
    const names = (Array.isArray(value) ? value : String(value).split(/\s+/)).filter((n) => TOKEN.test(n));
    return names.length ? names : undefined;
  }
  if (name === 'id') return typeof value === 'string' && ID.test(value) ? value : undefined;
  if (name === 'tabIndex') return Number(value) === 0 ? 0 : undefined;
  if (name === 'href') return safeAddress(value, LINKS) ? value : undefined;
  if (name === 'src' || name === 'poster' || name === 'cite') return safeAddress(value, FILES) ? value : undefined;
  if (name === 'srcSet') {
    const candidates = (Array.isArray(value) ? value.join(',') : String(value)).split(',').map((c) => c.trim().split(/\s+/)[0]);
    return candidates.every((c) => safeAddress(c, FILES)) ? value : undefined;
  }
  return value;
}

/** @param {any} node @param {boolean} inCode @returns {any[]} */
function cleanNode(node, inCode) {
  if (node.type === 'text') return [node];
  if (node.type !== 'element') return [];
  const tag = node.tagName;
  if (DROPPED.has(tag)) return [];
  const inside = inCode || tag === 'pre';
  const children = (node.children ?? []).flatMap((child) => cleanNode(child, inside));
  if (!ELEMENTS.has(tag)) return children;
  if (tag === 'input' && node.properties?.type !== 'checkbox') return [];
  const properties = {};
  for (const [name, value] of Object.entries(node.properties ?? {})) {
    const kept = cleanProperty(name, value, node, inside);
    if (kept !== undefined) properties[name] = kept;
  }
  if (tag === 'a' && /^https?:/i.test(String(properties.href ?? '').replace(INVISIBLE, ''))) properties.rel = ['noopener'];
  if (tag === 'input') {
    properties.type = 'checkbox';
    properties.disabled = true;
  }
  return [{ ...node, properties, children }];
}

/**
 * Parses the raw HTML in a text, then keeps only the elements, attributes and addresses a text needs: no script, no event attribute, no
 * address that runs code, no style outside a code block. Put it first among the rehype plugins.
 * @returns {(tree: import('hast').Root, file: import('vfile').VFile) => import('hast').Root}
 */
export function rehypeSanitize() {
  const parse = rehypeRaw();
  return (tree, file) => {
    const parsed = parse(tree, file);
    return { ...parsed, children: parsed.children.flatMap((child) => cleanNode(child, false)) };
  };
}
