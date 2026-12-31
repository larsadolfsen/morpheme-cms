import { FULL_WIDTH, entryMediaOf } from '../src/standard/cardItems/logic.mjs';
import { listOfAddress } from '../src/standard/rows/rows.mjs';
import { oneLine } from './one-line.mjs';

/** @typedef {Record<string, unknown>} Item */
/** @typedef {Record<string, unknown>} Props */
/** @typedef {(item: Item) => string | undefined} TitleOf the title of the page an item links to (`href`), when it has one */

export const CHANGE_TYPES = ['list', 'expand', 'steps', 'cards', 'imageandtext', 'table'];

const READERS = ['list', 'expand'];

const CARDS = ['cards', 'imageandtext'];

const PAGE_TITLES = ['list', 'expand'];

const KEYS = {
  list: ['title', 'text'],
  expand: ['title', 'text'],
  steps: ['title', 'text'],
  cards: ['title', 'text'],
  imageandtext: ['title', 'text'],
};

const str = (v) => (typeof v === 'string' ? v : '');
const isItem = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * A List - Expand's text (Markdown, as the answers of the FAQ list were) as plain text: bold, italic, code and links dropped to their text, a list's items and the paragraphs
 * one per line.
 * @param {string} markdown
 */
export function plainOf(markdown) {
  return String(markdown ?? '')
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '')
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/(\*\*|__)(.+?)\1/g, '$2')
        .replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, '$1$2')
        .replace(/(^|[^\w])_(?!\s)(.+?)_(?!\w)/g, '$1$2')
        .replace(/`([^`]*)`/g, '$1')
        .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
        .trim(),
    )
    .filter(Boolean)
    .join('\n');
}

/** An item kept from before the FAQ list became a List - Expand: its `question` and `answer` are the title and the text. @param {Item} item @returns {Item} */
function current(item) {
  if (!('question' in item || 'answer' in item) || 'title' in item) return item;
  const { question, answer, ...rest } = item;
  return { ...rest, ...(question === undefined ? {} : { title: question }), ...(answer === undefined ? {} : { text: answer }) };
}

/** The block an item kept from before a Table was in (its keys tell): a List - Expand's keeps its Markdown under `answer`, else a List's. @param {Item} item */
const keptType = (item) => ('answer' in item ? 'expand' : 'list');

/** The title an item shows in its block: its own, or, in a List or a List - Expand, its page's. @param {string} type @param {Item} item @param {TitleOf} [titleOf] */
function shownTitle(type, item, titleOf) {
  const own = str(item[KEYS[type][0]]);
  if (own.trim() || !PAGE_TITLES.includes(type) || !item.href) return own;
  return str(titleOf?.(item)) || own;
}

/** An item's text as plain text (a List - Expand's text without its Markdown). @param {string} type @param {Item} item */
const plainText = (type, item) => (type === 'expand' ? plainOf(str(item.text)) : str(item[KEYS[type][1]]));

/**
 * One item of block `from` as an item of block `to` (neither the Table): the title and the text under `to`'s keys, everything else kept.
 * @param {string} from @param {string} to @param {Item} item @param {TitleOf} [titleOf]
 * @returns {Item}
 */
function moveItem(from, to, item, titleOf) {
  if (from === to) return { ...item };
  const [fromTitle, fromText] = KEYS[from];
  const [toTitle, toText] = KEYS[to];
  const next = { ...item };
  const hadTitle = fromTitle in item;
  const title = PAGE_TITLES.includes(to) ? str(item[fromTitle]) : shownTitle(from, item, titleOf);
  const text = plainText(from, item);
  delete next[fromTitle];
  delete next[fromText];
  if (hadTitle || title) next[toTitle] = title;
  if (from === 'expand') {
    if (str(item.text) && str(item.text) !== text) next.answer = item.text;
    if (text) next[toText] = text;
  } else if (to === 'expand') {
    const kept = str(item.answer);
    if (text) next[toText] = kept && plainOf(kept) === text ? kept : text;
    delete next.answer;
  } else if (text) {
    next[toText] = text;
  }
  return next;
}

/** Takes the first entry of `pool` whose key is `key` out of it, in order; undefined when none is. @template T @param {{ key: string, value: T }[]} pool @param {string} key */
function take(pool, key) {
  const i = pool.findIndex((e) => e.key === key);
  return i < 0 ? undefined : pool.splice(i, 1)[0].value;
}

/** The Table's rows as arrays of texts (a missing or a broken `rows` is none). @param {unknown} rows @returns {string[][]} */
const rowsOf = (rows) => (Array.isArray(rows) ? rows.map((r) => (Array.isArray(r) ? r.map((c) => str(c)) : [])) : []);

/** The rows made as wide as the widest (a short row gets empty cells), at least `width`. @param {string[][]} rows @param {number} width */
function padded(rows, width) {
  const w = Math.max(width, ...rows.map((r) => r.length));
  return rows.map((r) => [...r, ...Array(w - r.length).fill('')]);
}

/** Block `from` (not the Table) as a Table. @param {string} from @param {Props} props @param {TitleOf} [titleOf] @returns {Props} */
function toTable(from, props, titleOf) {
  const items = (Array.isArray(props.items) ? props.items : []).filter(isItem);
  const kept = rowsOf(props.rows);
  const keptHeader = kept.length > 0 && props.header !== false;
  const pool = (keptHeader ? kept.slice(1) : kept).map((r) => ({ key: r[0] ?? '', value: r }));
  const body = items.map((item) => {
    const title = oneLine(shownTitle(from, item, titleOf)).trim();
    const text = oneLine(plainText(from, item)).trim();
    const was = take(pool, title);
    return [title, text, ...(was ? was.slice(2) : [])];
  });
  const width = Math.max(body.some((r) => r[1]) || body.some((r) => r.length > 2) ? 2 : 1, keptHeader ? kept[0].length : 1);
  const rows = padded([...(keptHeader ? [kept[0]] : []), ...body.map((r) => (width === 1 ? r.slice(0, 1) : r))], width);
  const next = { ...props, rows: rows.length ? rows : [['']] };
  if (!keptHeader) next.header = false;
  return next;
}

/** A Table as block `to`. @param {string} to @param {Props} props @param {TitleOf} [titleOf] @returns {Props} */
function fromTable(to, props, titleOf) {
  const rows = rowsOf(props.rows);
  const body = props.header === false ? rows : rows.slice(1);
  const [toTitle, toText] = KEYS[to];
  const pool = (Array.isArray(props.items) ? props.items : []).filter(isItem).map((item) => {
    const kept = current(item);
    const type = keptType(kept);
    return { key: oneLine(shownTitle(type, kept, titleOf)).trim(), value: { type, item: kept } };
  });
  const items = body.map(([title = '', text = '']) => {
    const was = take(pool, title);
    if (!was) return text ? { [toTitle]: title, [toText]: text } : { [toTitle]: title };
    const item = moveItem(was.type, to, was.item, titleOf);
    if (oneLine(shownTitle(to, item, titleOf)).trim() !== title) item[toTitle] = title;
    if (oneLine(plainText(to, item)).trim() !== text) {
      delete item[toText];
      if (to === 'expand' || was.type === 'expand') delete item.answer;
      if (text) item[toText] = text;
    }
    return item;
  });
  return { ...props, items };
}

/** The props as a List and a List - Expand read them: they show the list `from` names, so a static block's set-aside source is left out.
 * @param {Props} props @returns {Props} */
function asReader(props) {
  if (!props.entryMode) return props;
  const { entryMode, from, tags, howMany, ...own } = props;
  return entryMode === 'dynamic' ? { ...own, from: listOfAddress(from), ...(tags ? { tags } : {}), ...(howMany ? { howMany } : {}) } : own;
}

/** @param {Props} props @returns {Props} */
function asCards(props) {
  if (props.entryMode === 'dynamic') return { ...props, media: props.media ?? 'image' };
  if (!Array.isArray(props.items)) return props;
  const shown = props.items.map((item) => (isItem(item) ? entryMediaOf(item, props.media) : 'none'));
  const chosen = props.items.findIndex((item, i) => isItem(item) && item.media && shown[i] !== 'none');
  const media = shown.includes(props.media) ? props.media : (shown[chosen] ?? props.media ?? shown.find((kind) => kind !== 'none'));
  if (!media) return props;
  const items = props.items.map((item, i) =>
    isItem(item) && entryMediaOf(item, media) !== shown[i] ? { ...item, media: shown[i] } : item,
  );
  return { ...props, media, items };
}

/** @param {Props} props @returns {Props} */
function asImageAndText(props) {
  if (!Array.isArray(props.items)) return props;
  const items = props.items.map((item) => {
    if (!isItem(item) || !item.media || item[item.media] || !item[props.media]) return item;
    const { media, ...own } = item;
    return own;
  });
  return { ...props, items };
}

/** @param {Props} props @returns {Props} */
const withoutFullWidth = ({ columnSpan, ...rest }) => (columnSpan && columnSpan !== FULL_WIDTH ? { ...rest, columnSpan } : rest);

/**
 * The props of block `from` changed to block `to`: its items moved (title and text, everything else kept on the item), every prop kept, except a full width Cards don't have.
 * A block saved before is never changed by this unless an owner chooses Change to.
 * @param {string} from the block's type now
 * @param {string} to the type it becomes
 * @param {Props} props the block's props now
 * @param {TitleOf} [titleOf] the title of an item's page, for a row titled by its page
 * @returns {Props}
 */
export function changeTo(from, to, props, titleOf) {
  const given = isItem(props) ? props : {};
  if (from === to || !CHANGE_TYPES.includes(from) || !CHANGE_TYPES.includes(to)) return { ...given };
  const p = to === 'cards' ? withoutFullWidth(given) : given;
  if (to === 'table') return toTable(from, p, titleOf);
  const kept = READERS.includes(to)
    ? asReader(p)
    : from === 'imageandtext' && to === 'cards'
      ? asCards(p)
      : from === 'cards' && to === 'imageandtext'
        ? asImageAndText(p)
        : p;
  if (from === 'table') return fromTable(to, kept, titleOf);
  if (!Array.isArray(kept.items)) return { ...kept };
  return { ...kept, items: kept.items.map((item) => (isItem(item) ? moveItem(from, to, item, titleOf) : item)) };
}

/**
 * The blocks a block of `type` can change to, in the menu's order: the others; only List and List - Expand while it reads
 * its rows from a list (`from`), and also Cards and Image and text for each other; none while the template locks it or it must stay (the last shown of a block the page must have); and only
 * those the template allows, below their maximum.
 * @param {string} type
 * @param {Props} props
 * @param {{ blocks?: string[], max?: Record<string, number>, locked?: string[], have?: Record<string, number>, stays?: boolean }} [rules]
 *   the page's template and how many of each block the page has (`have`)
 * @returns {string[]}
 */
export function targets(type, props, rules = {}) {
  if (!CHANGE_TYPES.includes(type) || rules.locked?.includes(type) || rules.stays) return [];
  const reads = isItem(props) && !!asReader(props).from;
  return CHANGE_TYPES.filter(
    (t) =>
      t !== type &&
      (!reads || READERS.includes(t) || (CARDS.includes(type) && CARDS.includes(t))) &&
      (!rules.blocks || rules.blocks.includes(t)) &&
      (rules.max?.[t] === undefined || (rules.have?.[t] ?? 0) < rules.max[t]),
  );
}
