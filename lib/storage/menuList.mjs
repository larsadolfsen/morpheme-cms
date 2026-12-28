import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { mainMenuId, navItems, showsMenu } from '../../site/header.mjs';
import { freeTitle } from '../freeTitle.mjs';
import { lookupBy, referencesIn } from './liveLoader.mjs';
import { idMaker } from './markdownImport.mjs';
import { headerRows } from './pageBody.mjs';
import { blockTypeOf, fromItemList } from '../itemList.mjs';
import { must, PageFileError, WRITER } from './pageFiles.mjs';

const TYPE = 'SiteNavigationElement';
const VISITOR = { kind: 'visitor' };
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

  const stateOf = (menu, live) => {
    if (!live) return 'draft';
    return isDeepStrictEqual([menu.name, menu.hasPart ?? []], [live.name, live.hasPart ?? []]) ? 'published' : 'waiting';
  };

  const sourceOf = (id) => listed({ query: `"source":{"@id":"${id}"}` });
  const holding = (id) => listed({ query: `::block{#${id}}` });
  const isLive = ({ creativeWorkStatus }) => creativeWorkStatus !== 'Archived';

  /** The settings of each Tabs block that shows the menu `id`. */
  const tabsWith = async (id) => {
    const blocks = (await sourceOf(id)).filter((each) => each['@type'] === 'ItemList' && isLive(each) && blockTypeOf(each) === 'tabs');
    const held = await Promise.all(blocks.map(async (block) => (await holding(block['@id'])).some(isLive)));
    return blocks
      .filter((_, index) => held[index])
      .map((block) => fromItemList('tabs', block))
      .filter(showsMenu);
  };

  const usedBy = async (id) => {
    const owners = new Map();
    const seen = new Set([id]);
    let found = await sourceOf(id);
    while (found.length) {
      const blocks = [];
      for (const each of found) {
        if (seen.has(each['@id']) || !isLive(each)) continue;
        seen.add(each['@id']);
        if (OWNERS.has(each['@type'])) owners.set(each['@id'], { type: each['@type'], name: each.headline ?? each.name });
        else blocks.push(each['@id']);
      }
      found = (await Promise.all(blocks.map(holding))).flat();
    }
    return [...owners.values()];
  };

  const list = async () => {
    const [found, shown] = await Promise.all([listed({ type: TYPE }), gateway.list(VISITOR, { type: TYPE })]);
    const live = new Map(must(shown).map((menu) => [menu['@id'], menu]));
    const menus = await Promise.all(
      found.map(async (menu) => ({
        id: menu['@id'],
        name: menu.name,
        items: menu.hasPart?.length ?? 0,
        state: stateOf(menu, live.get(menu['@id'])),
        archived: menu.creativeWorkStatus === 'Archived',
        usedOn: await usedBy(menu['@id']),
      })),
    );
    return { menus: menus.sort((a, b) => a.name.localeCompare(b.name)) };
  };

  const open = async ({ id }) => {
    const [menu, live, pages, posts, tabs] = await Promise.all([
      menuOf(id),
      gateway.get(VISITOR, { id }),
      listed({ type: 'WebPage' }),
      listed({ type: 'BlogPosting' }),
      tabsWith(id),
    ]);
    return {
      menu,
      state: stateOf(menu, must(live)),
      openedAt: menu.dateModified,
      pages: [...pages, ...posts]
        .filter(isLive)
        .map((page) => ({ id: page['@id'], name: page.headline ?? page.name, url: page.url }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      tabs,
    };
  };

  const links = async () => {
    const [found, held] = await Promise.all([gateway.list(VISITOR, { type: TYPE }), headerRows(gateway)]);
    const menus = must(found);
    const pages = await lookupBy(gateway, VISITOR)(referencesIn(menus.flatMap((menu) => menu.hasPart ?? [])));
    const pageOf = new Map([...pages].map(([id, page]) => [id, { name: page.headline ?? page.name, url: page.url }]));
    return {
      main: held ? mainMenuId(held.header, held.rows) : 'menu',
      menus: Object.fromEntries(menus.map((menu) => [menu['@id'], { name: menu.name, items: navItems(menu.hasPart, pageOf) }])),
    };
  };

  const store = async (document, openedAt) => must(await gateway.save(writer, [{ document, openedAt }]))[0];

  const editable = async (id) => {
    const menu = await menuOf(id);
    if (menu.creativeWorkStatus === 'Archived') throw refused('This menu is deleted. Restore it first.');
    return menu;
  };

  const changed = async ({ menu, openedAt }, status) => {
    const { dateModified, ...current } = await editable(menu?.['@id']);
    return store({ ...current, ...status, hasPart: itemsOf(menu.hasPart, newId) }, openedAt);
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
      await store({ '@type': TYPE, '@id': id, name: free, hasPart: [], creativeWorkStatus: 'Draft' }, null);
      return { id };
    },

    /** @param {{ id: string, name: string }} chosen */
    async rename({ id, name }) {
      const { dateModified, ...menu } = await editable(id);
      await store({ ...menu, name: nameOf(name) }, dateModified);
      return list();
    },

    /** Saves a menu's items. The site shows them once the menu is published. @param {{ menu: Record<string, any>, openedAt: string }} change */
    async save(change) {
      const saved = await changed(change);
      const live = must(await gateway.get(VISITOR, { id: saved['@id'] }));
      return { menu: saved, openedAt: saved.dateModified, state: stateOf(saved, live) };
    },

    /** Saves a menu's items and publishes the menu. @param {{ menu: Record<string, any>, openedAt: string }} change */
    async publish(change) {
      const menu = await changed(change, { creativeWorkStatus: 'Published' });
      must(await gateway.publish(writer, menu['@id']));
      return { menu, openedAt: menu.dateModified, state: 'published' };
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
