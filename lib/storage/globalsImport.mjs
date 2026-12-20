import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { toItemList } from '../itemList.mjs';
import { idMaker } from './markdownImport.mjs';
import { saveAndPublish, WRITER } from './transfer.mjs';

const EXTERNAL = /^https?:\/\//;
const FILES = { menu: 'menu.json', mobileMenu: 'mobile-menu.json', footer: 'footer.json' };

/**
 * The documents of the menu, the mobile menu and the footer, from the files a site kept them in before the database
 * (`src/data/menu.json`, `mobile-menu.json` and `footer.json`). Anything that can't move is in `problems`, and anything that
 * moves changed is in `notes`.
 * @param {{ menu?: any, mobileMenu?: any, footer?: any }} files
 * @param {{ newId: (key: string) => string, pages: Map<string, { id: string, name: string }> }} context pages: the site's pages by `url`
 */
export function documentsFromGlobals({ menu, mobileMenu, footer }, { newId, pages }) {
  const documents = [];
  const problems = [];
  const notes = [];
  const status = { creativeWorkStatus: 'Published' };

  const entry = (global, { label, href, children }, key, { internalOnly }) => {
    const external = EXTERNAL.test(href);
    const page = external ? undefined : pages.get(href);
    if (external && internalOnly) problems.push(`${global}: "${label}" goes to ${href}, and a mobile menu item must be a page of the site`);
    else if (!external && !page) problems.push(`${global}: "${label}" goes to ${href}, and the site has no page at that address`);
    return {
      '@type': 'SiteNavigationElement',
      '@id': newId(key),
      ...(label && label !== page?.name ? { name: label } : {}),
      ...(external ? { url: href } : page ? { about: { '@id': page.id } } : {}),
      ...(children?.length
        ? { hasPart: children.map((child, index) => entry(global, child, `${key}:${index + 1}`, { internalOnly })) }
        : {}),
    };
  };

  const navigation = (id, name, file, { internalOnly = false } = {}) => {
    if (!file) return;
    documents.push({
      '@type': 'SiteNavigationElement',
      '@id': id,
      name,
      hasPart: (file.items ?? []).map((item, index) => entry(id, item, `${id}:${index + 1}`, { internalOnly })),
      ...status,
    });
    if ('enabled' in file)
      notes.push(`${id}: "enabled" is not stored here; the site's \`mobileNavigation\` says which menu a narrow screen shows`);
  };
  navigation('menu', 'Main menu', menu);
  navigation('mobile-menu', 'Mobile menu', mobileMenu, { internalOnly: true });

  if (footer) {
    const links = footer.links ?? [];
    const block = newId('footer:block:1');
    const parts = [footer.text?.trim(), ...(links.length ? [`## ${footer.linksHeading || 'Links'}`, `::block{#${block}}`] : [])];
    documents.push({ '@type': 'WPFooter', '@id': 'footer', text: parts.filter(Boolean).join('\n\n'), ...status });
    if (links.length) {
      const items = links.map(({ label, href }, index) => ({ '@id': newId(`footer:block:1:${index + 1}`), title: label, href }));
      const list = toItemList('list', { items });
      documents.push({ ...list, '@id': block, ...status });
    }
    if (footer.contactHeading)
      notes.push('footer: "contactHeading" is not stored; the footer reads the business row for its contact details');
  }
  return { documents, problems, notes };
}

const readJson = async (folder, name) => {
  try {
    return JSON.parse(await readFile(join(folder, name), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw new Error(`${name}: ${error.message}`);
  }
};

/**
 * Saves and publishes the menu, the mobile menu and the footer from the files in `folder`. The pages they link to must be saved
 * first. The same files give the same ids, so running it again changes the documents it made and adds none.
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder
 * @returns {Promise<{ count: number, notes: string[] }>}
 */
export async function importGlobals(gateway, folder) {
  const files = Object.fromEntries(
    await Promise.all(Object.entries(FILES).map(async ([key, name]) => [key, await readJson(folder, name)])),
  );
  const listed = await gateway.list(WRITER, {});
  if (!listed.ok) throw new Error(listed.error.message);
  const pages = new Map(listed.value.filter((row) => row.url).map((row) => [row.url, { id: row['@id'], name: row.name }]));
  const { documents, problems, notes } = documentsFromGlobals(files, { newId: idMaker(new Set()), pages });
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);
  const taken = new Map(listed.value.map((row) => [row['@id'], row['@type']]));
  const clash = documents.filter((document) => taken.has(document['@id']) && taken.get(document['@id']) !== document['@type']);
  if (clash.length)
    throw new Error(`Nothing was saved: the ids ${clash.map((document) => document['@id']).join(', ')} belong to other documents`);
  await saveAndPublish(gateway, documents);
  return { count: documents.length, notes };
}
