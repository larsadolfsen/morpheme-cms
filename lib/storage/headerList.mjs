import { randomUUID } from 'node:crypto';
import { mainMenuId } from '../../site/header.mjs';
import { BLOCK_LINE, searchAction, siteTitleElement } from '../blocks.mjs';
import { headerDocuments, menuTabs } from './headerDocuments.mjs';
import { lookupBy } from './liveLoader.mjs';
import { idMaker } from './markdownImport.mjs';
import { withEntryIds } from './pageFileBlocks.mjs';
import { headerRows } from './pageBody.mjs';
import { must, PageFileError, savedIds, WRITER } from './pageFiles.mjs';
import { blockIdsOf } from './storage.mjs';

const VISITOR = { kind: 'visitor' };
const PUBLISHED = { creativeWorkStatus: 'Published' };

const READY_MADE = {
  small: [{ componentType: 'SmallAppBar', leading: 'title', center: 'menu', centerAlignment: 'Trailing' }],
  mediumFlexible: [
    { componentType: 'MediumFlexibleAppBar', center: 'title' },
    { componentType: 'SmallAppBar', center: 'menu' },
  ],
  largeFlexible: [
    { componentType: 'LargeFlexibleAppBar', center: 'title' },
    { componentType: 'SmallAppBar', center: 'menu' },
  ],
  search: [
    { componentType: 'SmallAppBar', leading: 'logo', center: 'search', centerAlignment: 'Center' },
    { componentType: 'SmallAppBar', center: 'menu' },
  ],
};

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

  const mainMenu = async () => {
    const [held, found] = await Promise.all([headerRows(gateway), gateway.list(VISITOR, { type: 'SiteNavigationElement' })]);
    const menus = must(found);
    const shown = held && mainMenuId(held.header, held.rows);
    const main =
      menus.find((menu) => menu['@id'] === shown) ??
      menus.find((menu) => menu['@id'] === 'menu') ??
      menus.find((menu) => menu.name === 'Main menu') ??
      menus[0];
    return main?.['@id'] ?? 'menu';
  };

  const readyMade = async (name, bars, searchName) => {
    const main = await mainMenu();
    const newId = newIds();
    const held = {
      title: siteTitleElement({}),
      logo: siteTitleElement({ showName: false, showSubtitle: false }),
      menu: menuTabs(main),
      search: searchAction({ name: searchName, target: '/search/?q={q}' }),
    };
    const documents = [];
    const placed = (document) => {
      const id = newId(`block:${documents.length}`);
      documents.push({ ...document, '@id': id, ...PUBLISHED });
      return `::block{#${id}}`;
    };
    const text = bars
      .map(({ componentType, leading, center, centerAlignment }) =>
        placed({
          '@type': 'WebPageElement',
          componentType,
          ...(leading ? { leading: placed(held[leading]) } : {}),
          center: placed(held[center]),
          ...(centerAlignment ? { centerAlignment } : {}),
        }),
      )
      .join('\n\n');
    return add(name, { '@type': 'WPHeader', '@id': newId('header'), text, ...PUBLISHED }, documents);
  };

  return {
    list,

    /** A new header: the ready-made one `readyMade` names, else the one of `header.json` when it is given, else the site
     * title and the main menu.
     * @param {{ name: string, readyMade?: string, searchName?: string, header?: unknown }} from */
    async create({ name, readyMade: chosen, searchName, header = {} }) {
      if (chosen !== undefined) {
        if (!Object.hasOwn(READY_MADE, chosen)) throw new PageFileError('refused', 'There is no such ready-made header.');
        return readyMade(name, READY_MADE[chosen], searchName);
      }
      const shown = new Map();
      headerDocuments({ header }, { newId: newIds(), media: shown });
      const [images, main] = await Promise.all([shown.size ? listed({ type: 'ImageObject' }) : [], mainMenu()]);
      const { media, newMedia } = savedIds(new Map(images.map((each) => [each['@id'], each])), undefined, 'header');
      const newId = newIds();
      const {
        header: document,
        documents,
        problems,
      } = headerDocuments({ header }, { newId: (key) => (key === 'menu' ? main : newId(key)), media, status: PUBLISHED });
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
      const [header, ...blocks] = [...owned].map(([old, { dateModified, ...document }]) => ({
        ...withEntryIds(
          JSON.parse(JSON.stringify(document).replace(BLOCK_LINE, (line, held) => (owned.has(held) ? `::block{#${newId(held)}}` : line))),
          (held) => held && newId(held),
        ),
        '@id': newId(old),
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
