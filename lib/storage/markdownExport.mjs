import { stringify } from 'yaml';
import { BLOCK_LINE, BLOCK_TYPES, blockHtml, isBlockRow, UNKNOWN_BLOCK } from '../blocks.mjs';
import { cropOf } from '../crop.mjs';
import { blockTypeOf } from '../itemList.mjs';
import { blockDiv, blockSection, editorTypeOf, ownLines } from './pageFileBlocks.mjs';

/** How a page file's front matter is written: a text that the site's build would read as a date in quotes, and each value on one line. */
export const BUILD_YAML = { customTags: ['timestamp'], lineWidth: 0, flowCollectionPadding: false };

const ROW_FIELDS = ['@id', 'creativeWorkStatus', 'dateModified', 'dateCreated'];

/** A change a page file can't keep, with the reason for whoever saves it. */
export class PatchRefused extends Error {}

/** The types of what a block's line can name that is no block: a page, a media record, and a global with a block's type. */
const NOT_BLOCKS = new Set(['WebPage', 'BlogPosting', 'ImageObject', 'VideoObject', 'AudioObject', 'MediaObject', ...BLOCK_TYPES]);

const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

const withoutRowFields = (row) => Object.fromEntries(Object.entries(row).filter(([key]) => !ROW_FIELDS.includes(key)));

const altOf = ({ description, decorative }, use) => {
  if (use.decorative ?? (decorative && !use.description)) return { decorative: true };
  return { description: use.description ?? description, decorative: use.decorative };
};

const withMedia = (value, rows, known) => {
  if (Array.isArray(value)) return value.map((each) => withMedia(each, rows, known));
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, each]) => {
      const isItem = key === 'item' && each?.['@type'] === 'ImageObject';
      const record = (isItem || key === 'image') && each?.['@id'] ? rows.get(each['@id']) : undefined;
      if (!record) return [key, withMedia(each, rows, known)];
      const { contentUrl } = record;
      const { '@id': id, '@type': _type, description: _description, decorative: _decorative, ...own } = each;
      const use = present({ ...altOf(record, each), ...own });
      return [
        key,
        isItem || !known || Object.keys(use).length
          ? { '@type': 'ImageObject', ...(known ? {} : { '@id': id }), contentUrl, ...use }
          : contentUrl,
      ];
    }),
  );
};

/**
 * The front matter keys of a page or post: its fields under the names the file uses. `keywordKey` is the key the file keeps its
 * keywords under: `keywords` (a comma list, a page's default) or `categories` (a list, a post's default).
 *
 * @param {Record<string, any>} page the WebPage or BlogPosting
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {{ slug: string, keywordKey?: 'keywords' | 'categories' }} context slug: the file's path without `.md`
 * @returns {Record<string, any>}
 */
export function frontOf(page, rows, { slug, keywordKey }) {
  const post = page['@type'] === 'BlogPosting';
  const image = page.image ? { ...rows.get(page.image['@id']), ...page.image } : undefined;
  const shareImage = page.shareImage ? rows.get(page.shareImage['@id']) : undefined;
  const keywords = page.keywords ?? [];
  const key = keywordKey ?? (post ? 'categories' : 'keywords');
  return present({
    title: page.name,
    path: !post && page.url !== `/${slug}/` ? page.url : undefined,
    description: page.description,
    ...(key === 'categories' ? { categories: keywords.length ? keywords : undefined } : { keywords: keywords.join(', ') }),
    keyword: page.focusKeyword,
    order: page.position,
    status: page.creativeWorkStatus === 'Draft' ? 'draft' : undefined,
    date: page.datePublished,
    image: image?.contentUrl,
    imageAlt: image?.description,
    imageDecorative: image?.decorative,
    imageCrop: cropOf(page.image?.crop),
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    shareImage: shareImage?.contentUrl,
    shareTitle: page.shareTitle,
    shareDescription: page.shareDescription,
    canonical: page.canonicalUrl,
    noindex: page.noindex,
    nofollow: page.nofollow,
    unlisted: page.unlisted,
    review: page.review?.reviewBody,
    header: page.header?.['@id'],
  });
}

/** A block row as a page file holds it, with its images in it. @param {Record<string, any>} row @param {Map<string, Record<string, any>>} rows */
export const fileBlock = (row, rows) => withMedia(withoutRowFields(row), rows, blockTypeOf(row) !== undefined);

/** The ids of the blocks a document's `text` places. @param {Record<string, any>} page */
export const blocksOf = (page) => [...String(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]);

/** Why the editor couldn't read a page back, or `undefined`. @param {Record<string, any>[]} documents the page and its block rows */
export function unreadable([page, ...blocks]) {
  const placed = blocksOf(page);
  const other = blocks.find((block) => placed.includes(block['@id']) && !editorTypeOf(block));
  return other && `${other['@id']} is not a block.`;
}

/**
 * The `data-block` div of a block row.
 *
 * @param {string} id the block's `@id`
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 */
export const blockDivOf = (id, rows) => blockDiv(fileBlock(rows.get(id), rows));

/**
 * The blocks of a page's documents as its file holds them, each with its `@id`.
 *
 * @param {Record<string, any>[]} documents the page and its block rows @param {Map<string, Record<string, any>>} media by `contentUrl`
 */
export function fileBlocksOf([, ...blocks], media) {
  const rows = new Map([...media.values()].map((record) => [record['@id'], record]));
  return blocks.map((row) => ({ '@id': row['@id'], ...fileBlock(row, rows) }));
}

/** A page's `text` as the editor reads it: each `::block{#id}` line as the block's `data-block` div. A line for no block is text.
 * @param {string} text @param {Map<string, Record<string, any>>} rows */
export const editorBodyOf = (text, rows) =>
  text.replace(BLOCK_LINE, (line, id) => (isBlockRow(rows.get(id)) ? blockDivOf(id, rows) : line));

/**
 * A page's `text` as its file's body: each `::block{#id}` line as the block's `:::block{#id}` section, or what `written` has for it. A
 * line for no block is text.
 *
 * @param {string} text @param {Map<string, Record<string, any>>} rows @param {Map<string, string>} [written]
 */
export const fileBodyOf = (text, rows, written = new Map()) =>
  text.replace(BLOCK_LINE, (line, id, at) => {
    if (written.has(id)) return written.get(id);
    if (!isBlockRow(rows.get(id))) return line;
    return ownLines(text, at, line.length) ? blockSection(id, fileBlock(rows.get(id), rows)) : blockDivOf(id, rows);
  });

/**
 * The Markdown file of a page or post, as the editor reads it: front matter from the page's fields and each `::block{#id}` line
 * as the block's `data-block` div. The way back of `documentsFromMarkdown`; what that drops (`template`, `updated`) is not there.
 *
 * @param {Record<string, any>} page the WebPage or BlogPosting
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {{ slug: string }} context slug: the file's path without `.md`
 * @returns {string}
 */
export function markdownFromDocuments(page, rows, { slug }) {
  const front = frontOf(page, rows, { slug });
  return `---\n${stringify(front, BUILD_YAML)}---\n\n${editorBodyOf(page.text ?? '', rows)}\n`;
}

/**
 * A new page file of a page or post: its ID and fields as front matter, and its text with its blocks.
 *
 * @param {Record<string, any>} page @param {Map<string, Record<string, any>>} rows @param {{ slug: string }} context
 */
export const pageFileFromDocuments = (page, rows, { slug }) =>
  `---\n${stringify({ id: page['@id'], ...frontOf(page, rows, { slug }) }, BUILD_YAML)}---\n\n${fileBodyOf(page.text ?? '', rows)}\n`;

/** Whether the page editor keeps a line in its place, so nobody deletes the block in this row by typing: for each row, also of a block no
 * renderer knows, but for a page, a media record or a global. @param {Record<string, any> | undefined} row */
export const isHeldRow = (row) => isBlockRow(row) || (!!row && !NOT_BLOCKS.has(row['@type']));

/** A page's `text` as the page editor draws it: each line it keeps in its place as the block's `data-block` div, or as an unknown one.
 * @param {string} text @param {Map<string, Record<string, any>>} rows */
export const heldBodyOf = (text, rows) =>
  text.replace(BLOCK_LINE, (line, id) => (isHeldRow(rows.get(id)) ? (blockDivOf(id, rows) ?? blockHtml(UNKNOWN_BLOCK)) : line));

/** The body of a page's `text`, each `::block{#id}` line as the block's `data-block` div, or nothing when no renderer knows the block. A
 * line for no block is text. */
export const bodyOf = (page, rows) =>
  (page.text ?? '').replace(BLOCK_LINE, (line, id) => {
    const row = rows.get(id);
    if (!row || (row['@type'] && !isBlockRow(row))) return line;
    return blockTypeOf(row) ? blockDivOf(id, rows) : '';
  });
