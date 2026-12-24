import { LISTS_TAG } from './cacheTags.mjs';
import { lookupBy, referencesIn } from './liveLoader.mjs';
import { blockDivOf, frontOf } from './markdownExport.mjs';
import { BLOCK_LINE } from './storage.mjs';

const VISITOR = { kind: 'visitor' };

const DEFAULTS = { description: '', categories: [], order: 0, noindex: false, nofollow: false };

/**
 * A page from the database as a page from a file is read: its fields as the front matter of the pages collection, and its text with
 * each `::block{#id}` line as the block's `data-block` div, so the layout draws both the same way. A block that is not published
 * is left out.
 *
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'list'>} gateway
 * @param {Record<string, any>} page the WebPage with its references filled in (`image`, `shareImage`)
 * @returns {Promise<{ data: Record<string, any>, body: string, tags: string[] }>} `tags`: the rows the page reads besides itself, and `LISTS_TAG` for a dynamic list
 */
export async function pageFromDocument(gateway, page) {
  const lookup = lookupBy(gateway, VISITOR);
  const text = page.text ?? '';
  const blockIds = [...text.matchAll(BLOCK_LINE)].map((match) => match[1]);
  const rows = await lookup(blockIds);
  const media = await lookup([...referencesIn([...rows.values()])].filter((id) => !rows.has(id)));
  for (const [id, row] of media) rows.set(id, row);
  for (const key of ['image', 'shareImage']) if (page[key]?.['@id']) rows.set(page[key]['@id'], page[key]);
  const front = frontOf(page, rows, { slug: '' });
  const hasList = [...rows.values()].some((row) => row.entryMode === 'dynamic' && typeof row.source === 'string');
  return {
    data: { ...DEFAULTS, ...front, path: page.url },
    body: text.replace(BLOCK_LINE, (_line, id) => (rows.has(id) ? blockDivOf(id, rows, page.url) : '')),
    tags: [...rows.keys(), ...(hasList ? [LISTS_TAG] : [])],
  };
}
