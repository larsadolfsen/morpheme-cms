import { randomUUID } from 'node:crypto';
import { BLOCK_LINE } from '../blocks.mjs';
import { headerDocuments } from './headerDocuments.mjs';
import { lookupBy } from './liveLoader.mjs';
import { idMaker } from './markdownImport.mjs';
import { must, PageFileError, savedIds, WRITER } from './pageFiles.mjs';
import { blockIdsOf } from './storage.mjs';

const PUBLISHED = { creativeWorkStatus: 'Published' };

/**
 * The site's headers in the database: what the editor's list shows and does. Each action answers the list as it is afterwards.
 * `default` is the header the site row points to, and `usedOn` names the pages that show another header than that one.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function headerList(gateway, { writer = WRITER } = {}) {
  const lookup = lookupBy(gateway, writer);
  const listed = async (query) => must(await gateway.list(writer, query));
  const row = async (id) => must(await gateway.get(writer, { id }));

  const headerOf = async (id) => {
    const header = typeof id === 'string' ? await row(id) : null;
    if (header?.['@type'] !== 'WPHeader') throw new PageFileError('refused', 'There is no such header.');
    return header;
  };

  const list = async () => {
    const [found, site, referring] = await Promise.all([listed({ type: 'WPHeader' }), row('site'), listed({ query: '"header":{' })]);
    const pointing = referring.filter((each) => each['@type'] !== 'WebSite' && each.creativeWorkStatus !== 'Archived');
    const headers = found
      .map((header) => ({
        id: header['@id'],
        name: header.name,
        default: header['@id'] === site?.header?.['@id'],
        archived: header.creativeWorkStatus === 'Archived',
        usedOn: pointing.filter((page) => page.header?.['@id'] === header['@id']).map((page) => page.headline ?? page.name),
      }))
      .sort((a, b) => Number(b.default) - Number(a.default) || a.name.localeCompare(b.name));
    return { headers };
  };

  const newIds = () => {
    const make = idMaker(new Set());
    const salt = randomUUID();
    return (key) => make(`${salt}:${key}`);
  };

  const add = async (name, header, documents) => {
    if (typeof name !== 'string' || !name.trim()) throw new PageFileError('refused', 'A header needs a name.');
    const names = new Set((await listed({ type: 'WPHeader' })).map((each) => each.name));
    let free = name;
    for (let number = 2; names.has(free); number += 1) free = `${name} ${number}`;
    must(
      await gateway.save(
        writer,
        [{ ...header, name: free }, ...documents].map((document) => ({ document, openedAt: null })),
      ),
    );
    must(await gateway.publish(writer, header['@id']));
    return list();
  };

  return {
    list,

    /** A new header: the one of `header.json` and `menu.json` when they are given, else the site title and the main menu.
     * @param {{ name: string, header?: unknown, menu?: unknown }} from */
    async create({ name, header = {}, menu = {} }) {
      const shown = new Map();
      headerDocuments({ header, menu }, { newId: newIds(), media: shown });
      const [images, menus] = await Promise.all([
        shown.size ? listed({ type: 'ImageObject' }) : [],
        listed({ type: 'SiteNavigationElement' }),
      ]);
      const { media, newMedia } = savedIds(new Map(images.map((each) => [each['@id'], each])), undefined, 'header');
      const main = menus.find((each) => each.name === 'Main menu')?.['@id'] ?? 'menu';
      const newId = newIds();
      const {
        header: document,
        documents,
        problems,
      } = headerDocuments({ header, menu }, { newId: (key) => (key === 'menu' ? main : newId(key)), media, status: PUBLISHED });
      if (problems.length) throw new PageFileError('refused', problems.join('\n'));
      return add(name, document, [...documents, ...newMedia()]);
    },

    /** A copy of a header with its own app bars and blocks. @param {{ id: string, name: string }} from */
    async copy({ id, name }) {
      const owned = new Map([[id, await headerOf(id)]]);
      let level = [...owned.values()];
      while (level.length) {
        const found = await lookup(level.flatMap(blockIdsOf).filter((each) => !owned.has(each)));
        for (const [each, block] of found) owned.set(each, block);
        level = [...found.values()];
      }
      const newId = newIds();
      const ids = new Map([...owned.keys()].map((old) => [old, newId(old)]));
      const [header, ...blocks] = [...owned].map(([old, { dateModified, ...document }]) => ({
        ...JSON.parse(JSON.stringify(document).replace(BLOCK_LINE, (line, held) => (ids.has(held) ? `::block{#${ids.get(held)}}` : line))),
        '@id': ids.get(old),
        ...PUBLISHED,
      }));
      return add(name, header, blocks);
    },

    /** Makes a header the site's default, or with `id` `null` the header of the site's files, which the site row then names
     * no other in place of. @param {{ id: string | null }} chosen */
    async makeDefault({ id }) {
      if (id !== null && (await headerOf(id)).creativeWorkStatus === 'Archived')
        throw new PageFileError('refused', 'Restore the header before you make it the default.');
      const { header, ...site } = await row('site');
      const document = id === null ? site : { ...site, header: { '@id': id } };
      must(await gateway.save(writer, [{ document, openedAt: site.dateModified }]));
      must(await gateway.publish(writer, 'site'));
      return list();
    },

    /** @param {{ id: string }} chosen */
    async archive({ id }) {
      await headerOf(id);
      if ((await row('site'))?.header?.['@id'] === id)
        throw new PageFileError('refused', 'Make another header the default before you archive this one.');
      must(await gateway.archive(writer, id));
      return list();
    },

    /** @param {{ id: string }} chosen */
    async restore({ id }) {
      await headerOf(id);
      must(await gateway.restore(writer, id));
      return list();
    },
  };
}
