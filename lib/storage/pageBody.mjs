import { blockTypeOf } from '../itemList.mjs';
import { lookupBy, referencesIn } from './liveLoader.mjs';
import { blockDivOf, frontOf } from './markdownExport.mjs';
import { BLOCK_LINE } from './storage.mjs';

const VISITOR = { kind: 'visitor' };

const DEFAULTS = { description: '', categories: [], order: 0, noindex: false, nofollow: false };

const dataOf = (page, rows) => ({ ...DEFAULTS, ...frontOf(page, rows, { slug: '' }), path: page.url });

const bodyOf = (page, rows) =>
  (page.text ?? '').replace(BLOCK_LINE, (_line, id) => (rows.has(id) && blockTypeOf(rows.get(id)) ? blockDivOf(id, rows, page.url) : ''));

const blockRows = async (lookup, pages) => {
  const rows = await lookup(pages.flatMap((page) => [...(page.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1])));
  const media = await lookup([...referencesIn([...rows.values()])].filter((id) => !rows.has(id)));
  return new Map([...rows, ...media]);
};

const entryOf = (row, rows, lookup) => {
  const { status: _status, ...data } = dataOf(row, rows);
  if (row['@type'] === 'BlogPosting') data.date = new Date(row.datePublished ?? row.dateModified);
  return {
    id: row.url.replace(/^\/|\/$/g, '') || 'index',
    data,
    get body() {
      return bodyOf(row, rows);
    },
    async load() {
      for (const [id, document] of await blockRows(lookup, [row])) rows.set(id, document);
      return [row['@id'], ...rows.keys()];
    },
  };
};

/**
 * The pages or posts of a site with a database: every published row of `type`, and every file whose address no page or post row
 * holds, whatever that row's status. A row comes as an entry of the file collections (`id`, `data`, `body`). A page's blocks are read
 * by its `load()`, which a page that is drawn calls before it reads its `body`, and which answers the ids of the rows it read; a post
 * has its blocks already, for its reading time.
 *
 * @template T
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'list' | 'urls'>} gateway
 * @param {T[]} files
 * @param {{ type: 'WebPage' | 'BlogPosting', addressOf: (file: T) => string }} options
 */
export async function entriesWithRows(gateway, files, { type, addressOf }) {
  const [listed, urls] = await Promise.all([gateway.list(VISITOR, { type }), gateway.urls(VISITOR)]);
  if (!listed.ok) throw new Error(listed.error.message);
  if (!urls.ok) throw new Error(urls.error.message);
  const held = new Set(urls.value);
  const published = listed.value.filter((row) => row.url);
  const lookup = lookupBy(gateway, VISITOR);
  const rows = new Map([
    ...(await lookup(published.flatMap(({ image, shareImage }) => [image?.['@id'], shareImage?.['@id']]).filter(Boolean))),
    ...(type === 'BlogPosting' ? await blockRows(lookup, published) : []),
  ]);
  return [...files.filter((file) => !held.has(addressOf(file))), ...published.map((row) => entryOf(row, rows, lookup))];
}

/**
 * What a dynamic list of a site with a database reads: the database's rows, and the bundled files no row holds, as one list.
 *
 * @param {Record<'get' | 'list' | 'urls', (...args: any[]) => Promise<any>>} database
 * @param {Record<string, (...args: any[]) => Promise<any>>} files
 */
export function readingWithFiles(database, files) {
  return {
    get: database.get,
    /** @param {{ kind: string }} reader @param {Record<string, any>} query */
    async list(reader, { limit, ...query }) {
      const [rows, found, urls] = await Promise.all([database.list(reader, query), files.list(reader, query), database.urls(reader)]);
      const failed = [rows, found, urls].find((answer) => !answer.ok);
      if (failed) return failed;
      const held = new Set(urls.value);
      const sign = query.sort?.direction === 'asc' ? 1 : -1;
      const all = [...rows.value, ...found.value.filter((document) => !held.has(document.url))];
      all.sort((a, b) => sign * (a.datePublished ?? '').localeCompare(b.datePublished ?? ''));
      return { ok: true, value: all.slice(0, limit) };
    },
  };
}
