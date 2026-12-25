import { stringify } from 'yaml';
import { BLOCK_LINE, blockHtml } from '../blocks.mjs';
import { blockTypeOf, fromItemList, ITEM_LIST_BLOCKS } from '../itemList.mjs';

const ROW_FIELDS = ['@id', 'creativeWorkStatus', 'dateModified', 'dateCreated'];

const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

const withoutRowFields = (row) => Object.fromEntries(Object.entries(row).filter(([key]) => !ROW_FIELDS.includes(key)));

const withMedia = (value, rows) => {
  if (Array.isArray(value)) return value.map((each) => withMedia(each, rows));
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, each]) => {
      const record = key === 'image' && each?.['@id'] ? rows.get(each['@id']) : undefined;
      if (!record) return [key, withMedia(each, rows)];
      const { '@id': _id, contentUrl, ...use } = { ...record, ...each };
      return [key, Object.keys(present(use)).length ? { '@type': 'ImageObject', contentUrl, ...present(use) } : contentUrl];
    }),
  );
};

/**
 * The front matter keys of a page or post: its fields under the names the file uses. `keywordKey` is the key the file keeps its
 * keywords under: `keywords` (a comma list, a page's default) or `categories` (a list, a post's default).
 *
 * @param {Record<string, any>} page the WebPage or BlogPosting
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {{ slug: string, keywordKey?: 'keywords' | 'categories', ids?: boolean }} context slug: the file's path without `.md`;
 *   ids: the file keeps the page's `@id`
 * @returns {Record<string, any>}
 */
export function frontOf(page, rows, { slug, keywordKey, ids }) {
  const post = page['@type'] === 'BlogPosting';
  const image = page.image ? { ...rows.get(page.image['@id']), ...page.image } : undefined;
  const shareImage = page.shareImage ? rows.get(page.shareImage['@id']) : undefined;
  const keywords = page.keywords ?? [];
  const key = keywordKey ?? (post ? 'categories' : 'keywords');
  return present({
    id: ids ? page['@id'] : undefined,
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

/**
 * The `data-block` div of a block row.
 *
 * @param {string} id the block's `@id`
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {string} slug the file's path without `.md`, for the error
 * @param {boolean} [ids] the file keeps the block's `@id`
 */
export function blockDivOf(id, rows, slug, ids) {
  const row = rows.get(id);
  const type = row && blockTypeOf(row);
  if (!type) throw new Error(`${slug}: the block ${id} is not a block the editor knows`);
  const props = withMedia(withoutRowFields(row), rows);
  const own = ids ? { '@id': id } : {};
  if (type === 'cookies') return blockHtml(type, own);
  return blockHtml(type, { ...own, ...(ITEM_LIST_BLOCKS.includes(type) ? fromItemList(type, props) : props) });
}

/**
 * The Markdown file of a page or post, as the editor reads it: front matter from the page's fields and each `::block{#id}` line
 * as the block's `data-block` div. The way back of `documentsFromMarkdown`; what that drops (`template`, `updated`) is not there.
 *
 * @param {Record<string, any>} page the WebPage or BlogPosting
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {{ slug: string, ids?: boolean }} context slug: the file's path without `.md`; ids: the file keeps each `@id`
 * @returns {string}
 */
export function markdownFromDocuments(page, rows, { slug, ids }) {
  const front = frontOf(page, rows, { slug, ids });
  const body = (page.text ?? '').replace(BLOCK_LINE, (_line, id) => blockDivOf(id, rows, slug, ids));
  return `---\n${stringify(front)}---\n\n${body}\n`;
}

/** The body of a page's `text`, each `::block{#id}` line as the block's `data-block` div, or nothing when it is no block here. */
export const bodyOf = (page, rows) =>
  (page.text ?? '').replace(BLOCK_LINE, (_line, id) => (rows.has(id) && blockTypeOf(rows.get(id)) ? blockDivOf(id, rows, page.url) : ''));
