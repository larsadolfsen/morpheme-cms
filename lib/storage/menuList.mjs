import { randomUUID } from 'node:crypto';
import { mainMenuId, navItems } from '../../site/header.mjs';
import { freeTitle } from '../freeTitle.mjs';
import { idMaker } from './markdownImport.mjs';
import { headerRows } from './pageBody.mjs';
import { must, PageFileError, WRITER } from './pageFiles.mjs';

const TYPE = 'SiteNavigationElement';
const OWNERS = new Set(['WPHeader', 'WPFooter', 'WPSideBar', 'WebPage', 'BlogPosting']);
const ADDRESS = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)[^\s\\\p{Cc}]*$/iu;
const refused = (message) => new PageFileError('refused', message);

const nameOf = (name) => {
  if (typeof name !== 'string' || !name.trim()) throw refused('A menu needs a name.');
  return name.trim();
};

const address = (url) => {
  if (typeof url === 'string' && ADDRESS.test(url)) return url;
  throw refused(`A menu item can't open ${url}. Use a full address, or one that starts with /.`);
};

/** The items of a menu as they are stored, from what the editor sends: only the fields a menu item has, each with an `@id`. */
function itemsOf(sent, newId) {
  if (!Array.isArray(sent)) throw refused('A menu needs a list of items.');
  return sent.map((item) => {
    const name = typeof item?.name === 'string' ? item.name.trim() : '';
    const icon = typeof item?.icon === 'string' && /^[a-z0-9_]+$/.test(item.icon) ? item.icon : '';
    const about = typeof item?.about?.['@id'] === 'string' && item.about['@id'];
    const url = !about && item?.url ? address(item.url.trim?.() ?? item.url) : '';
    const hasPart = item?.hasPart?.length ? itemsOf(item.hasPart, newId) : null;
    if (!about && !name) throw refused('A menu item without a page needs a label.');
    if (!about && !url && !hasPart) throw refused(`"${name}" needs a page, an address, or sub-items.`);
    return {
      '@type': TYPE,
      '@id': typeof item['@id'] === 'string' && !item['@id'].startsWith('new-') ? item['@id'] : newId(),
      ...(name ? { name } : {}),
      ...(icon ? { icon } : {}),
      ...(about ? { about: { '@id': about } } : {}),
      ...(url ? { url } : {}),
      ...((about || url) && item.opensInNewTab === true ? { opensInNewTab: true } : {}),
      ...(hasPart ? { hasPart } : {}),
    };
  });
}

/**
 * The site's menus in the database: what the editor's Menu screens show and do.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function menuList(gateway, { writer = WRITER } = {}) {
  const listed = async (query) => must(await gateway.list(writer, query));
  const row = async (id) => must(await gateway.get(writer, { id }));
  const make = idMaker(new Set());
  const newId = () => make(randomUUID());

  const menuOf = async (id) => {
    const menu = typeof id === 'string' ? await row(id) : null;
    if (menu?.['@type'] !== TYPE) throw refused('There is no such menu.');
    return menu;
  };

  const usedBy = async (id) => {
    const owners = new Map();
    const seen = new Set([id]);
    let found = await listed({ query: `"source":{"@id":"${id}"}` });
    while (found.length) {
      const blocks = [];
      for (const each of found) {
        if (seen.has(each['@id']) || each.creativeWorkStatus === 'Archived') continue;
        seen.add(each['@id']);
        if (OWNERS.has(each['@type'])) owners.set(each['@id'], { type: each['@type'], name: each.headline ?? each.name });
        else blocks.push(each['@id']);
      }
      found = (await Promise.all(blocks.map((block) => listed({ query: `::block{#${block}}` })))).flat();
    }
    return [...owners.values()];
  };

  const list = async () => {
    const found = await listed({ type: TYPE });
    const menus = await Promise.all(
      found.map(async (menu) => ({
        id: menu['@id'],
        name: menu.name,
        items: menu.hasPart?.length ?? 0,
        archived: menu.creativeWorkStatus === 'Archived',
        usedOn: await usedBy(menu['@id']),
      })),
    );
    return { menus: menus.sort((a, b) => a.name.localeCompare(b.name)) };
  };

  const open = async ({ id }) => {
    const [menu, pages, posts] = await Promise.all([menuOf(id), listed({ type: 'WebPage' }), listed({ type: 'BlogPosting' })]);
    return {
      menu,
      openedAt: menu.dateModified,
      pages: [...pages, ...posts]
        .filter((page) => page.creativeWorkStatus !== 'Archived')
        .map((page) => ({ id: page['@id'], name: page.headline ?? page.name, url: page.url }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    };
  };

  const links = async () => {
    const [menus, pages, posts, held] = await Promise.all([
      listed({ type: TYPE }),
      listed({ type: 'WebPage' }),
      listed({ type: 'BlogPosting' }),
      headerRows(gateway),
    ]);
    const published = (documents) => documents.filter((each) => each.creativeWorkStatus === 'Published');
    const pageOf = new Map(
      published([...pages, ...posts]).map((page) => [page['@id'], { name: page.headline ?? page.name, url: page.url }]),
    );
    return {
      main: held ? mainMenuId(held.header, held.rows) : 'menu',
      menus: Object.fromEntries(published(menus).map((menu) => [menu['@id'], navItems(menu.hasPart, pageOf)])),
    };
  };

  const store = async (document, openedAt) => {
    const [saved] = must(await gateway.save(writer, [{ document: { ...document, creativeWorkStatus: 'Published' }, openedAt }]));
    must(await gateway.publish(writer, document['@id']));
    return saved;
  };

  return {
    list,
    open,
    links,

    /** @param {{ name: string }} from */
    async create({ name }) {
      const wanted = nameOf(name);
      const names = new Set((await listed({ type: TYPE })).map((each) => each.name));
      const free = names.has(wanted) ? freeTitle(wanted, (next) => names.has(next)) : wanted;
      const id = newId();
      await store({ '@type': TYPE, '@id': id, name: free, hasPart: [] }, null);
      return { id };
    },

    /** @param {{ id: string, name: string }} chosen */
    async rename({ id, name }) {
      const { dateModified, ...menu } = await menuOf(id);
      await store({ ...menu, name: nameOf(name) }, dateModified);
      return list();
    },

    /** Saves and publishes a menu's items. @param {{ menu: Record<string, any>, openedAt: string }} changed */
    async save({ menu, openedAt }) {
      const { dateModified, ...current } = await menuOf(menu?.['@id']);
      const saved = await store({ ...current, hasPart: itemsOf(menu.hasPart, newId) }, openedAt);
      return { menu: saved, openedAt: saved.dateModified };
    },

    /** @param {{ id: string }} chosen */
    async archive({ id }) {
      await menuOf(id);
      if ((await usedBy(id)).length) throw refused('A block still shows this menu. Take it out of that block first.');
      must(await gateway.archive(writer, id));
      return list();
    },

    /** @param {{ id: string }} chosen */
    async restore({ id }) {
      await menuOf(id);
      must(await gateway.restore(writer, id));
      return list();
    },
  };
}
