import { LISTS_TAG } from './cacheTags.mjs';
import { lookupBy, referencesIn } from './liveLoader.mjs';
import { blockDivOf, frontOf } from './markdownExport.mjs';
import { BLOCK_LINE } from './storage.mjs';

const VISITOR = { kind: 'visitor' };

const DEFAULTS = { description: '', categories: [], order: 0, noindex: false, nofollow: false };

const dataOf = (page, rows) => ({ ...DEFAULTS, ...frontOf(page, rows, { slug: '' }), path: page.url });

const bodyOf = (page, rows) => (page.text ?? '').replace(BLOCK_LINE, (_line, id) => (rows.has(id) ? blockDivOf(id, rows, page.url) : ''));

const entryOf = (row, rows) => {
  const { status: _status, ...data } = dataOf(row, rows);
  if (row['@type'] === 'BlogPosting') data.date = new Date(row.datePublished ?? row.dateModified);
  return {
    id: row.url.replace(/^\/|\/$/g, '') || 'index',
    data,
    get body() {
      return bodyOf(row, rows);
    },
  };
};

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
  const blockIds = [...(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]);
  const rows = await lookup(blockIds);
  const media = await lookup([...referencesIn([...rows.values()])].filter((id) => !rows.has(id)));
  for (const [id, row] of media) rows.set(id, row);
  for (const key of ['image', 'shareImage']) if (page[key]?.['@id']) rows.set(page[key]['@id'], page[key]);
  const hasList = [...rows.values()].some((row) => row.entryMode === 'dynamic' && typeof row.source === 'string');
  return { data: dataOf(page, rows), body: bodyOf(page, rows), tags: [...rows.keys(), ...(hasList ? [LISTS_TAG] : [])] };
}

/**
 * The pages or posts of a site with a database: every published row of `type`, and every file whose address no page or post row
 * holds, whatever that row's status. A row comes as an entry of the file collections (`id`, `data`, `body`).
 *
 * @template T
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'list' | 'urls'>} gateway
 * @param {T[]} files
 * @param {{ type: 'WebPage' | 'BlogPosting', addressOf: (file: T) => string }} options
 */
export async function entriesWithRows(gateway, files, { type, addressOf }) {
  const [listed, urls] = await Promise.all([gateway.list(VISITOR, {}), gateway.urls(VISITOR)]);
  if (!listed.ok) throw new Error(listed.error.message);
  if (!urls.ok) throw new Error(urls.error.message);
  const held = new Set(urls.value);
  const rows = new Map(listed.value.map((row) => [row['@id'], row]));
  const published = listed.value.filter((row) => row['@type'] === type && row.url);
  return [...files.filter((file) => !held.has(addressOf(file))), ...published.map((row) => entryOf(row, rows))];
}
