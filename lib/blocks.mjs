import { carouselOf } from './migrate-carousel.mjs';
import { BLOCK_NAME, fromItemList, isItemList, ITEM_LIST_BLOCKS, toItemList } from './itemList.mjs';
import { isPromotion } from './promotions.mjs';

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const unescape = (s) =>
  s
    .replace(/&quot;|&#34;|&#x22;/gi, '"')
    .replace(/&lt;|&#60;|&#x3c;/gi, '<')
    .replace(/&gt;|&#62;|&#x3e;/gi, '>')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&amp;|&#38;|&#x26;/gi, '&');

export const searchAction = ({ name, target, '@id': id }) => ({
  '@type': 'SearchAction',
  componentType: 'SearchBar',
  name,
  target,
  'query-input': 'required name=q',
  ...(id ? { '@id': id } : {}),
});

export const BLOCK_LINE = /::block\{#([^}]+)\}/g;

export const BLOCK_TYPES = new Set(['ItemList', 'WebPageElement', 'SearchAction']);
export const MEDIA_TYPES = ['ImageObject', 'VideoObject', 'AudioObject', 'MediaObject'];
export const UNKNOWN_BLOCK = 'unknown';
const BLOCK_FIELDS = ['text', 'leading', 'center', 'trailing'];

/** Whether a stored document is a block, which a `::block{#id}` line can place. A promotion and the site's cookie list have a block's type, but they are globals.
 * @param {Record<string, any> | undefined} document */
export const isBlockRow = (document) =>
  Boolean(document?.blockType || BLOCK_TYPES.has(document?.['@type'])) && document?.['@id'] !== 'cookieList' && !isPromotion(document);

/** The ids of the blocks a document places, in its own areas, its breakpoints' and its items'. */
export const blockIdsOf = (document) =>
  [document, ...Object.values(document.breakpoints ?? {}), ...[document.itemListElement].flat().map((element) => element?.item)].flatMap(
    (each) => BLOCK_FIELDS.flatMap((field) => [...String(each?.[field] ?? '').matchAll(BLOCK_LINE)].map((match) => match[1])),
  );

/** The document with what `placed` gives for each `::block{#id}` line that `blockIdsOf` reads. `size` is the breakpoint the line is for, or ''.
 * @param {Record<string, any>} document @param {(line: string, id: string, size: string) => string} placed @returns {Record<string, any>} */
export const withPlaced = (document, placed) => {
  const own = (area, size = '') =>
    Object(area) === area && !Array.isArray(area)
      ? Object.fromEntries(
          Object.entries(area).map(([field, value]) => [
            field,
            BLOCK_FIELDS.includes(field) && typeof value === 'string'
              ? value.replace(BLOCK_LINE, (line, id) => placed(line, id, size))
              : value,
          ]),
        )
      : area;
  const ownItem = (entry) => (entry?.item ? { ...entry, item: own(entry.item) } : entry);
  const { breakpoints, itemListElement } = document;
  return {
    ...own(document),
    ...(breakpoints &&
      !Array.isArray(breakpoints) && {
        breakpoints: Object.fromEntries(Object.entries(breakpoints).map(([size, each]) => [size, own(each, size)])),
      }),
    ...(itemListElement && { itemListElement: Array.isArray(itemListElement) ? itemListElement.map(ownItem) : ownItem(itemListElement) }),
  };
};

/** The `componentType` of each block that is stored as a `WebPageElement`, by the editor's type. @type {Map<string, string>} */
export const PAGE_ELEMENTS = new Map([
  ['sitetitle', 'SiteTitle'],
  ['cookies', 'CookieList'],
]);

/** The stored form of a block in `PAGE_ELEMENTS`. @param {string} type @param {Record<string, any>} [props] */
export const pageElement = (type, props) => ({ '@type': 'WebPageElement', componentType: PAGE_ELEMENTS.get(type), ...props });

/** What each app block's settings name for its stored form, by block name; the editor fills it from the definitions.
 * @type {Map<string, { componentType?: string, itemType?: string }>} */
export const appShapes = new Map();

/** Whether the editor has no block of this type: an unknown one, or one of an app that isn't on. @param {string} type */
export const isUnknownType = (type) => type === UNKNOWN_BLOCK || (type.includes('/') && !appShapes.has(type));

/** An app's block as it is stored: its props are the stored names already, so only `@type`, `blockType` and each entry's
 * `ListItem`, `position` and `item` type are filled in. A stored block of an app that isn't in `appShapes` keeps all it has.
 * @param {string} type @param {Record<string, any>} props @returns {Record<string, any>} */
export function appBlock(type, props) {
  const { componentType, itemType = 'Thing' } = appShapes.get(type) ?? {};
  const { '@type': kind, itemListElement: entries, ...rest } = props;
  const list = entries !== undefined || componentType !== undefined || rest.componentType !== undefined;
  const isFilled = Array.isArray(entries) && (!kind || appShapes.has(type));
  return {
    '@type': isFilled ? 'ItemList' : (kind ?? (list ? 'ItemList' : 'WebPageElement')),
    ...(componentType ? { componentType } : {}),
    ...rest,
    blockType: type,
    ...(entries !== undefined && {
      itemListElement: isFilled
        ? entries.map(({ item, ...entry }, index) => ({
            '@type': 'ListItem',
            ...entry,
            position: index + 1,
            item: item?.['@id'] ? item : { '@type': itemType, ...item },
          }))
        : entries,
    }),
  };
}

/** A block as it is stored, from what a person fills in. @returns {Record<string, any>} */
export const storedForm = (type, props) => {
  if (type.includes('/')) return appBlock(type, props);
  if (ITEM_LIST_BLOCKS.includes(type)) return toItemList(type, props);
  if (type === 'search') return searchAction(props);
  return PAGE_ELEMENTS.has(type) ? pageElement(type, props) : props;
};

export function blockHtml(type, props = {}) {
  const json = JSON.stringify(storedForm(type, props));
  const name = escape(String(type));
  return json === '{}' ? `<div data-block="${name}"></div>` : `<div data-block="${name}" data-props="${escape(json)}"></div>`;
}

const BLOCK = new RegExp(`<div data-block="(${BLOCK_NAME})"(?: data-props="([^"]*)")?\\s*></div>`);

const oldCards = (raw) => {
  const { design, background, kind, color, media: blockMedia, items, ...props } = raw;
  const list = Array.isArray(items) ? items : null;
  const card = (c) => c && typeof c === 'object';
  const oldDesign = design === 'text' || design === 'icon' || design === 'image';
  const perCard = !!list?.some((c) => card(c) && 'media' in c);
  const both = !!list?.some((c) => card(c) && c.href && Array.isArray(c.buttons) && c.buttons.length > 0);
  if (!oldDesign && !perCard && !both && background === undefined && kind === undefined) return { type: 'cards', props: raw };
  const media = oldDesign
    ? design === 'text'
      ? 'none'
      : design
    : perCard
      ? (list.find((c) => card(c) && 'media' in c).media ?? 'icon')
      : (blockMedia ?? 'icon');
  const colored = background === 'accent' ? { design: 'filled', color: 'primary-container' } : {};
  const type = kind === 'filled' || kind === 'elevated' ? kind : !oldDesign && (design === 'filled' || design === 'elevated') ? design : '';
  return {
    type: 'cards',
    props: {
      ...props,
      ...(type ? { design: type } : {}),
      ...(color && (type === 'filled' || colored.design) ? { color } : {}),
      ...colored,
      ...(media !== 'icon' ? { media } : {}),
      ...(list
        ? {
            items: list.map((c) => {
              if (!card(c)) return c;
              const { media: _, icon, image, video, buttons, ...rest } = c;
              return {
                ...rest,
                ...(media === 'icon' && icon ? { icon } : {}),
                ...(media === 'image' && image ? { image } : {}),
                ...(media === 'video' && video ? { video } : {}),
                ...(!c.href && Array.isArray(buttons) && buttons.length ? { buttons } : {}),
              };
            }),
          }
        : {}),
    },
  };
};

const FORMER = {
  blog: (props) => ({ type: 'posts', props: { ...props, show: 'all', design: 'featured' } }),
  links: ({ groups, ...props }) =>
    Array.isArray(groups)
      ? {
          type: 'list',
          props: {
            ...props,
            items: groups.flatMap((g) => [
              { title: g?.title ?? '', ...(g?.href ? { href: g.href } : {}) },
              ...(Array.isArray(g?.paths) ? g.paths : []).map((href) => ({ href })),
            ]),
          },
        }
      : { type: 'list', props },
  points: ({ items, ...props }) =>
    Array.isArray(items) ? { type: 'list', props: { ...props, items: items.map(({ more, ...row }) => row) } } : { type: 'list', props },
  segmented: ({ show, only, items, ...props }) =>
    show === 'all'
      ? {
          type: 'list',
          props: {
            ...props,
            design: 'segmented',
            ...(Array.isArray(items)
              ? {
                  items: items.map((row) =>
                    row && typeof row === 'object' && 'buttons' in row ? (({ buttons, ...rest }) => rest)(row) : row,
                  ),
                }
              : {}),
          },
        }
      : {
          type: 'expand',
          props: { ...props, design: 'segmented', ...(only === undefined ? {} : { only }), ...(items === undefined ? {} : { items }) },
        },
  accordion: ({ items, ...props }) =>
    Array.isArray(items)
      ? {
          type: 'expand',
          props: {
            ...props,
            design: 'segmented',
            items: items.map(({ label, href, text, more }) => ({
              title: label,
              ...(text?.trim() ? { text } : {}),
              ...(href ? { href } : {}),
              ...(Array.isArray(more) && more.length ? { buttons: more.map((m) => ({ label: m?.label ?? '', href: m?.href ?? '' })) } : {}),
            })),
          },
        }
      : { type: 'expand', props },
  faq: ({ items, ...props }) => ({
    type: 'expand',
    props: {
      ...props,
      design: 'segmented',
      faq: true,
      ...(Array.isArray(items)
        ? {
            items: items.map((row) => {
              if (!row || typeof row !== 'object') return row;
              const { question, answer, ...rest } = row;
              return { ...(question === undefined ? {} : { title: question }), ...(answer === undefined ? {} : { text: answer }), ...rest };
            }),
          }
        : {}),
    },
  }),
  cards: (raw) => carouselOf(oldCards(raw)),
  list: (raw) => {
    const { design, ...props } = raw;
    const headings = Array.isArray(props.items) && props.items.some((row) => row && typeof row === 'object' && 'heading' in row);
    if (!headings && (design === undefined || design === 'segmented')) return { type: 'list', props: raw };
    const plain = headings
      ? {
          ...props,
          items: props.items.map((row) =>
            row && typeof row === 'object' && 'heading' in row ? (({ heading, ...rest }) => rest)(row) : row,
          ),
        }
      : props;
    return { type: 'list', props: design === 'segmented' ? { ...plain, design } : plain };
  },
};

const tonal = (list) =>
  Array.isArray(list) ? list.map((b) => (b && typeof b === 'object' && b.kind === 'elevated' ? { ...b, kind: 'tonal' } : b)) : list;
const NO_ELEVATED = {
  buttons: (props) => (Array.isArray(props.items) ? { ...props, items: tonal(props.items) } : props),
  cards: (props) => noElevatedCards(props),
  carousel: (props) => noElevatedCards(props),
};
const noElevatedCards = (props) =>
  Array.isArray(props.items)
    ? {
        ...props,
        items: props.items.map((c) => (c && typeof c === 'object' && Array.isArray(c.buttons) ? { ...c, buttons: tonal(c.buttons) } : c)),
      }
    : props;

const propsOf = (type, json) => {
  const props = json ? JSON.parse(unescape(json)) : {};
  if (type === 'search') return { name: props.name, target: props.target, ...(props['@id'] ? { '@id': props['@id'] } : {}) };
  if (PAGE_ELEMENTS.has(type)) {
    const { '@type': _type, componentType: _componentType, ...own } = props;
    return own;
  }
  return ITEM_LIST_BLOCKS.includes(type) && isItemList(props) ? fromItemList(type, props) : props;
};

const read = (type, props, types) => {
  let block;
  try {
    block = { type, props: propsOf(type, props) };
  } catch {
    return null;
  }
  if (FORMER[type]) block = FORMER[type](block.props);
  if (NO_ELEVATED[block.type]) block = { type: block.type, props: NO_ELEVATED[block.type](block.props) };
  return types && !types.includes(block.type) ? null : block;
};

/** The block a piece of HTML is, when it is written in an old form that is read as another block (FORMER) or with props that
 * are read differently ({ type, props }, as the editor writes it when the page is saved), else null.
 * @param {string} html
 * @returns {{ type: string; props: Record<string, any> } | null} */
export function migratedBlock(html) {
  const m = html.trim().match(new RegExp(`^${BLOCK.source}$`));
  if (!m || !(FORMER[m[1]] || NO_ELEVATED[m[1]])) return null;
  const block = read(m[1], m[2], null);
  if (!block) return null;
  let props;
  try {
    props = propsOf(m[1], m[2]);
  } catch {
    return null;
  }
  return block.type === m[1] && JSON.stringify(block.props) === JSON.stringify(props) ? null : block;
}

/** The block a piece of HTML is (and nothing else), or null; of any type unless types are given.
 * @param {string} html
 * @param {string[] | null} [types] */
export function parseBlock(html, types = null) {
  const m = html.trim().match(new RegExp(`^${BLOCK.source}$`));
  return m ? read(m[1], m[2], types) : null;
}

/** The id of the last heading in the HTML right above a block, which names the block.
 * @param {string | undefined} html @returns {string | undefined} */
export const headingIdOf = (html = '') => [...html.matchAll(/<h[1-6]\b([^>]*)>/g)].at(-1)?.[1].match(/\sid="([^"]+)"/)?.[1];

/** Every block in a text, hidden ones too, in order ({ type, props }), of any type. nested: also those in the text of a
 * block (a block inside the text of another block, written in its props), each after the block it is in.
 * @param {string} html
 * @returns {{ type: string; props: Record<string, any> }[]} */
export function blocksIn(html, nested = false) {
  const found = [...html.matchAll(new RegExp(BLOCK.source, 'g'))].map((m) => read(m[1], m[2], null)).filter((b) => b !== null);
  if (!nested) return found;
  const inside = (b) =>
    Object.values(b.props).flatMap((v) => (typeof v === 'string' && v.includes('data-block=') ? blocksIn(v, true) : []));
  return found.flatMap((b) => [b, ...inside(b)]);
}

export function splitBlocks(html, types) {
  const parts = [];
  const all = new RegExp(BLOCK.source, 'g');
  let last = 0;
  for (const m of html.matchAll(all)) {
    const block = read(m[1], m[2], types);
    if (!block) continue;
    parts.push({ html: html.slice(last, m.index) });
    if (!block.props.hidden) parts.push(block);
    last = m.index + m[0].length;
  }
  parts.push({ html: html.slice(last) });
  return parts.filter((p) => p.html === undefined || p.html.trim());
}
