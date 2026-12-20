import { stringify } from 'yaml';
import { blockHtml } from '../blocks.mjs';
import { blockTypeOf, fromItemList } from '../itemList.mjs';
import { BLOCK_LINE } from './storage.mjs';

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
 * The Markdown file of a page or post, as the editor reads it: front matter from the page's fields and each `::block{#id}` line
 * as the block's `data-block` div. The way back of `documentsFromMarkdown`; what that drops (`template`, `updated`) is not there.
 *
 * @param {Record<string, any>} page the WebPage or BlogPosting
 * @param {Map<string, Record<string, any>>} rows the block rows and media records by `@id`
 * @param {{ slug: string }} context slug: the file's path without `.md`
 * @returns {string}
 */
export function markdownFromDocuments(page, rows, { slug }) {
  const post = page['@type'] === 'BlogPosting';
  const image = page.image ? { ...rows.get(page.image['@id']), ...page.image } : undefined;
  const shareImage = page.shareImage ? rows.get(page.shareImage['@id']) : undefined;
  const keywords = page.keywords ?? [];
  const front = present({
    title: page.name,
    path: !post && page.url !== `/${slug}/` ? page.url : undefined,
    description: page.description,
    ...(post ? { categories: keywords.length ? keywords : undefined } : { keywords: keywords.join(', ') }),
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
  });
  const body = (page.text ?? '').replace(BLOCK_LINE, (_line, id) => {
    const row = rows.get(id);
    const type = row && blockTypeOf(row);
    if (!type) throw new Error(`${slug}: the block ${id} is not a block the editor knows`);
    return blockHtml(type, fromItemList(type, withMedia(withoutRowFields(row), rows)));
  });
  return `---\n${stringify(front)}---\n\n${body}\n`;
}
