import { blockIdsOf, isBlockRow } from '../blocks.mjs';
import { readTags } from '../requestOnce.mjs';
import { addressTag, LISTS_TAG } from './cacheTags.mjs';
import { lookupBy, readImages } from './liveLoader.mjs';
import { blocksOf, bodyOf, frontOf } from './markdownExport.mjs';
import { referencesIn, usedIdsIn } from './storage.mjs';

const VISITOR = { kind: 'visitor' };
const ACCOUNT = { kind: 'account' };

const DEFAULTS = { description: '', categories: [], order: 0, noindex: false, nofollow: false };

const dataOf = (page, rows) => ({ ...DEFAULTS, ...frontOf(page, rows, { slug: '' }), path: page.url });

/** `rows` with an empty one for each of `ids` whose block the site holds but the reader doesn't get, so the page leaves it out. A line for a
 * block that isn't there at all is text. */
const withHidden = async (gateway, rows, ids) => {
  const missing = [...new Set(ids)].filter((id) => !rows.has(id));
  const held = await Promise.all(
    missing.map(async (id) => {
      const found = await gateway.get(ACCOUNT, { id });
      if (!found.ok) throw new Error(found.error.message);
      return found.value;
    }),
  );
  return new Map([...rows, ...held.filter(isBlockRow).map((document) => [document['@id'], {}])]);
};

/**
 * The blocks and media records of these pages by `@id`, for `bodyOf`.
 *
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'get' | 'list'>} gateway
 * @param {Record<string, any>[]} pages
 * @param {ReturnType<typeof lookupBy>} [lookup]
 */
export const blockRows = async (gateway, pages, lookup = lookupBy(gateway, VISITOR)) => {
  const placed = pages.flatMap(blocksOf);
  const rows = await withHidden(gateway, await lookup(placed), placed);
  const media = await lookup([...referencesIn([...rows.values()])].filter((id) => !rows.has(id)));
  return new Map([...rows, ...media]);
};

const tagged = (lookup) => (ids) => {
  const wanted = [...ids];
  readTags(...wanted);
  return lookup(wanted);
};

/**
 * The header a page shows, from the database or the GitHub data files: the page's own `header`, else the site's default,
 * each only when published, with its app bars and their blocks by `@id`. Undefined when neither is there.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} database
 * @param {string} [pageHeader] the `@id` the page points to
 */
export async function headerRows(database, pageHeader) {
  const asked = tagged(lookupBy(database, VISITOR));
  const first = await asked([pageHeader, 'site'].filter(Boolean));
  let header = first.get(pageHeader);
  if (header?.['@type'] !== 'WPHeader') {
    const id = first.get('site')?.header?.['@id'];
    header = id && (await asked([id])).get(id);
  }
  if (header?.['@type'] !== 'WPHeader') return undefined;
  const bars = await asked(blockIdsOf(header));
  const placed = [...bars.values()].flatMap(blockIdsOf);
  const blocks = await withHidden(database, await asked(placed), placed);
  const media = await asked(
    [...referencesIn([header.source, ...bars.values(), ...blocks.values()])].filter((id) => !bars.has(id) && !blocks.has(id)),
  );
  return { header, rows: new Map([...bars, ...blocks, ...media]) };
}

const entryOf = (row, rows, gateway) => {
  const { status: _status, ...data } = dataOf(row, rows);
  if (row['@type'] === 'BlogPosting') data.date = new Date(row.datePublished ?? row.dateModified);
  const rowIds = [row['@id'], row.image?.['@id'], row.shareImage?.['@id']].filter(Boolean);
  let body;
  return {
    id: row.url.replace(/^\/|\/$/g, '') || 'index',
    data,
    rowIds,
    get body() {
      return (body ??= bodyOf(row, rows));
    },
    async load() {
      readTags(...rowIds);
      for (const [id, document] of await blockRows(gateway, [row], tagged(lookupBy(gateway, VISITOR)))) rows.set(id, document);
      body = bodyOf(row, rows);
      await readImages(gateway, body);
    },
  };
};

/**
 * A page or post as it is drawn. A file with uploaded images gets a `load()`, as a row has, which reads their media records.
 *
 * @template {{ rowIds?: string[], body?: string, data: Record<string, any> } | undefined} T
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'list'> | undefined} gateway
 * @param {T} entry
 */
export const drawable = (gateway, entry) => {
  const used = [entry?.body, entry?.data.image, entry?.data.shareImage];
  return gateway && entry && !entry.rowIds && usedIdsIn(used).size ? { ...entry, load: () => readImages(gateway, used) } : entry;
};

const FILE_NAME_BYTES = 255;
const ADDRESS_BYTES = 1024;

/** Whether a build can write a page at this address and a browser can open it: it ends with `/`, no part is empty, `..`, named like an
 * HTML file or longer than a file's name can be, and it has no `%`, `?`, `#`, control character, line separator or accent apart from its letter.
 * @param {string} path */
export const canBeBuilt = (path) => {
  try {
    const opened = decodeURI(new URL(path, 'https://site.example').pathname) === path && !path.includes('//');
    const written =
      path.endsWith('/') &&
      path === path.normalize('NFC') &&
      !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(path) &&
      Buffer.byteLength(path) <= ADDRESS_BYTES;
    return opened && written && path.split('/').every((part) => Buffer.byteLength(part) <= FILE_NAME_BYTES && !part.endsWith('.html'));
  } catch {
    return false;
  }
};

/**
 * An entry looked up by its address: what the request read is the address, found or not, and the rows the entry comes from.
 *
 * @template {{ rowIds?: string[] } | undefined} T
 * @param {string} path
 * @param {T} entry
 */
export const readAt = (path, entry) => {
  readTags(addressTag(path), ...(entry?.rowIds ?? []));
  return entry;
};

/**
 * The pages or posts of a site with a database: every published row of `type`, and every file whose address no page or post row
 * holds, whatever that row's status. A row comes as an entry of the file collections (`id`, `data`, `body`). A page's blocks are read
 * by its `load()`, which a page that is drawn calls before it reads its `body`; a post has its blocks already, for its reading time.
 *
 * @template T
 * @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'get' | 'list' | 'urls'>} gateway
 * @param {T[]} files
 * @param {{ type: 'WebPage' | 'BlogPosting', addressOf: (file: T) => string }} options
 */
export async function entriesWithRows(gateway, files, { type, addressOf }) {
  const [listed, urls] = await Promise.all([gateway.list(VISITOR, { type }), gateway.urls(VISITOR)]);
  if (!listed.ok) throw new Error(listed.error.message);
  if (!urls.ok) throw new Error(urls.error.message);
  const held = new Set(urls.value);
  const own = files.filter((file) => !held.has(addressOf(file)));
  const published = listed.value.filter((row) => row.url);
  const lookup = lookupBy(gateway, VISITOR);
  const images = published.flatMap(({ image, shareImage }) => [image?.['@id'], shareImage?.['@id']]).filter(Boolean);
  const rows = new Map([
    ...(await lookup(new Set([...images, ...usedIdsIn(own.map((file) => file.data.image))]))),
    ...(type === 'BlogPosting' ? await blockRows(gateway, published, lookup) : []),
  ]);
  return [...own, ...published.map((row) => entryOf(row, rows, gateway))];
}

/**
 * What a dynamic list of a site with a database reads: the database's rows, and the bundled files no row holds, as one list.
 *
 * @param {Record<'get' | 'list' | 'urls', (...args: any[]) => Promise<any>>} database
 * @param {Record<string, (...args: any[]) => Promise<any>>} files
 */
export function readingWithFiles(database, files) {
  return {
    /** @param {{ kind: string }} reader @param {{ id?: string, url?: string }} ref */
    get(reader, ref) {
      readTags(ref.id ?? addressTag(ref.url));
      return database.get(reader, ref);
    },
    /** @param {{ kind: string }} reader @param {Record<string, any>} query */
    async list(reader, { limit, ...query }) {
      readTags(LISTS_TAG);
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
