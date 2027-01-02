import { appBlock, blockHtml, isBlockRow, PAGE_ELEMENTS, pageElement, unescape, UNKNOWN_BLOCK } from '../blocks.mjs';
import { BLOCK_NAME, blockTypeOf, fromItemList, isItemList, ITEM_LIST_BLOCKS, toItemList } from '../itemList.mjs';

export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
/** What a stored document says, without when and how it was saved. @param {Record<string, any>} [document] */
export const contentOf = ({ dateModified: _time, creativeWorkStatus: _status, ...content } = {}) => content;

/** Whether two stored documents say the same. @param {Record<string, any>} [a] @param {Record<string, any>} [b] */
export const hasSameContent = (a, b) => a === b || JSON.stringify(contentOf(a)) === JSON.stringify(contentOf(b));

export const isReference = (value) => Object.keys(value).length === 1 && '@id' in value;

/** `value` with the ID `idFor` gives each object in an array for the one it has, or none. An `@id` outside an array, or of an image,
 * points to a document, and stays. */
export const withEntryIds = (value, idFor) => {
  if (isObject(value))
    return Object.fromEntries(
      Object.entries(value).map(([key, each]) => [key, key === 'image' && Array.isArray(each) ? each : withEntryIds(each, idFor)]),
    );
  if (!Array.isArray(value)) return value;
  return value.map((each) => {
    if (!isObject(each) || isReference(each)) return each;
    const { '@id': written, ...rest } = each;
    const id = idFor(written);
    if (id && written) return { ...withEntryIds(each, idFor), '@id': id };
    return { ...(id ? { '@id': id } : {}), ...withEntryIds(rest, idFor) };
  });
};

export const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

/** `value` with each image in it as what `refOf` gives for its address and this use of it. Without `inBlock` only for an image with an ID. */
export const withImages = (value, refOf, inBlock = true) => {
  if (Array.isArray(value)) return value.map((each) => withImages(each, refOf, inBlock));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, each]) => {
      const isImage = each?.['@type'] === 'ImageObject' && each.contentUrl && (inBlock || each['@id']);
      if (inBlock && key === 'image' && typeof each === 'string') return [key, refOf(each)];
      if (key === 'image' && isImage) {
        const { '@type': _type, '@id': _id, contentUrl, ...use } = each;
        return [key, refOf(contentUrl, use)];
      }
      if (key === 'item' && isImage) {
        const { contentUrl, description, decorative, ...own } = each;
        return [key, { ...own, ...refOf(contentUrl, { description, decorative }) }];
      }
      return [key, withImages(each, refOf, inBlock)];
    }),
  );
};

/** A reference to the record in `media` of the image at `contentUrl`, for this use of it. An image without a record gets one there.
 * @param {Map<string, Record<string, any>>} media by `contentUrl` @param {(key: string) => string} newId */
export const imageRefs =
  (media, newId) =>
  (contentUrl, use = {}) => {
    const decorative = use.decorative || undefined;
    if (!media.has(contentUrl))
      media.set(contentUrl, {
        '@type': 'ImageObject',
        '@id': newId(`media:${contentUrl}`),
        contentUrl,
        ...present({ description: use.description, decorative }),
      });
    return { '@id': media.get(contentUrl)['@id'], ...present({ ...use, decorative }) };
  };

/** The IDs of the entries in `value`. @returns {string[]} */
export const entryIdsOf = (value) => {
  const ids = [];
  withEntryIds(value, (id) => void ids.push(id));
  return ids.filter(Boolean);
};

const OPEN = '^:::block\\{#([^}\\r\\n]+)\\}[ \\t]*\\r?\\n';

/** A block in a page's Markdown: a page file's `:::block{#id}` section (groups 1 and 2: its id and its JSON), or the editor's
 * `data-block` div (groups 3 and 4: its type and its escaped props). */
export const PAGE_BLOCK = new RegExp(
  `${OPEN}([\\s\\S]*?)\\r?\\n:::[ \\t]*$|<div data-block="(${BLOCK_NAME})"(?: data-props="([^"]*)")?\\s*></div>`,
  'gm',
);

/** A `:::block{#id}` line, with its id. */
export const SECTION_LINE = new RegExp(OPEN, 'gm');

/** Whether an editor's block of this type is stored as a document of its own, with an ID. @param {string} type */
export const hasStoredForm = (type) =>
  type.includes('/') || ITEM_LIST_BLOCKS.includes(type) || PAGE_ELEMENTS.has(type) || ['search', UNKNOWN_BLOCK].includes(type);

/**
 * The stored form of an editor's block, or `null` for a block that has none yet. Throws when its props are not valid JSON.
 *
 * @param {string} type @param {string} [json] the div's escaped `data-props` @returns {Record<string, any> | null}
 */
export function storedBlock(type, json) {
  const props = json ? JSON.parse(unescape(json)) : {};
  if (type.includes('/')) return appBlock(type, props);
  if (type === UNKNOWN_BLOCK) return isBlockRow(props) ? props : null;
  if (type === 'search' && props['@type'] === 'SearchAction') return props;
  if (PAGE_ELEMENTS.has(type)) return pageElement(type, props);
  if (isItemList(props)) return props;
  return ITEM_LIST_BLOCKS.includes(type) ? toItemList(type, props) : null;
}

/** The block a page file's section holds. Throws when it is not a JSON object. @param {string} json @returns {Record<string, any>} */
export function sectionBlock(json) {
  const block = JSON.parse(json);
  if (block === null || typeof block !== 'object' || Array.isArray(block)) throw new Error('A block is a JSON object');
  return block;
}

/** The type the editor has a stored block under, or `undefined` when it is not a block. @param {Record<string, any>} block */
export const editorTypeOf = (block) => blockTypeOf(block) ?? (isBlockRow(block) ? UNKNOWN_BLOCK : undefined);

/** The editor's div of a stored block, or `null` when it is not a block. @param {Record<string, any>} block */
export function blockDiv(block) {
  const type = editorTypeOf(block);
  if (!type) return null;
  return blockHtml(type, ITEM_LIST_BLOCKS.includes(type) ? fromItemList(type, block) : block);
}

const typeFirst = (_key, value) => {
  if (value === null || typeof value !== 'object' || !('@id' in value)) return value;
  const { '@type': type, '@id': id, ...rest } = value;
  return { ...(type === undefined ? {} : { '@type': type }), '@id': id, ...rest };
};

/** A page file's section of a stored block. @param {string} id @param {Record<string, any>} block */
export const blockSection = (id, block) => `:::block{#${id}}\n${JSON.stringify(block, typeFirst, 2)}\n:::`;

/** Whether a piece of a text has its lines to itself. @param {string} text @param {number} at @param {number} length */
export const ownLines = (text, at, length) => /(^|\n)$/.test(text.slice(0, at)) && /^[ \t]*(\r?\n|$)/.test(text.slice(at + length));

/**
 * A page file as the editor and the site's Markdown read it: each `:::block{#id}` section as its `data-block` div. A section that
 * can't be read stays as it is.
 *
 * @param {string} text @returns {string}
 */
export function editorTextOf(text) {
  if (!text.includes(':::block{#')) return text;
  return text.replace(PAGE_BLOCK, (written, id, json) => {
    if (!id) return written;
    try {
      return blockDiv(sectionBlock(json)) ?? written;
    } catch {
      return written;
    }
  });
}
