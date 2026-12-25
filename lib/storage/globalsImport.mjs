import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { schemeFields } from './colorFiles.mjs';
import { cookieListDocument } from './cookieList.mjs';
import { headerDocuments } from './headerDocuments.mjs';
import { blocksFromMarkdown, idMaker } from './markdownImport.mjs';
import { saveAndPublish, WRITER } from './transfer.mjs';

const FILES = {
  footer: 'footer.json',
  header: 'header.json',
  contact: 'contact.json',
  social: 'social.json',
  theme: 'theme.json',
  colors: 'colors.json',
};

/**
 * The documents of the globals and settings a site keeps in files (`src/data/menus/`, `cookie-list/`, `footer.json`, `header.json`, `contact.json`, `social.json`, `theme.json` and `colors.json`). Anything that can't move is in `problems`, and
 * anything that moves changed or stays behind is in `notes`.
 * @param {{ menus?: any[], cookies?: Record<string, any>, footer?: any, header?: any, contact?: any, social?: any, theme?: any, colors?: any }} files
 *   menus: the menu files, each as parsed; cookies: the cookie files, each as parsed, by its path
 * @param {{ newId: (key: string) => string, site?: Record<string, any> }} context site: the saved `site` row, which keeps its other fields
 */
export function documentsFromGlobals({ menus = [], cookies, footer, header, contact, social, theme, colors }, { newId, site = {} }) {
  const documents = [];
  const problems = [];
  const notes = [];
  const status = { creativeWorkStatus: 'Published' };
  const media = new Map();
  const textOf = (source, slug) => {
    const made = blocksFromMarkdown(source, { slug, newId, media });
    problems.push(...made.problems);
    documents.push(...made.blocks);
    return made.text;
  };

  for (const each of menus) documents.push(...each['@graph']);
  if (cookies && Object.keys(cookies).length) documents.push(cookieListDocument(cookies, newId));

  if (footer) documents.push({ '@type': 'WPFooter', '@id': 'footer', text: textOf(footer.text ?? '', 'footer.json'), ...status });

  const headerId = (menus.length || [footer, header, contact, social, theme, colors].some(Boolean)) && newId('header');
  if (headerId) {
    const made = headerDocuments({ header }, { newId: (key) => (key === 'menu' ? 'menu' : newId(key)), media, status });
    documents.push(...made.documents, made.header);
    problems.push(...made.problems);
  }

  if (contact || social) {
    const [, postalCode, addressLocality] = contact?.city?.match(/^(\d\S*)\s+(.+)$/) ?? [, undefined, contact?.city];
    const sameAs = (social?.profiles ?? []).map((profile) => (typeof profile === 'string' ? profile : profile?.url)).filter(Boolean);
    documents.push({
      '@type': 'Organization',
      '@id': 'organization',
      ...(contact?.name ? { name: contact.name } : {}),
      ...(contact?.phone ? { telephone: contact.phone } : {}),
      ...(contact?.email ? { email: contact.email } : {}),
      ...(contact?.street || addressLocality
        ? {
            address: {
              '@type': 'PostalAddress',
              ...(contact.street ? { streetAddress: contact.street } : {}),
              ...(postalCode ? { postalCode } : {}),
              ...(addressLocality ? { addressLocality } : {}),
            },
          }
        : {}),
      ...(sameAs.length ? { sameAs } : {}),
      ...status,
    });
    if (contact?.cvr) notes.push('contact: "cvr" is not stored');
    if (social && Object.keys(social).some((key) => key.startsWith('share'))) notes.push('social: the share settings are not stored');
  }

  const { harmony, contrast } = colors?.dynamic ?? {};
  const scheme = colors && newId('color-scheme');
  if (colors) {
    documents.push({ '@type': 'ColorScheme', '@id': scheme, name: 'Site colors', ...schemeFields(colors), ...status });
    const left = Object.entries({
      harmony: harmony === 'custom' ? undefined : harmony,
      contrast: contrast === 'standard' ? undefined : contrast,
    })
      .filter(([, value]) => value !== undefined)
      .map(([key]) => key);
    if (left.length) notes.push(`colors: ${left.join(', ')} ${left.length === 1 ? 'is' : 'are'} not stored`);
  }

  if (headerId) {
    documents.push({
      ...site,
      '@type': 'WebSite',
      '@id': 'site',
      ...(contact?.name ? { name: contact.name } : {}),
      ...(contact?.role ? { alternativeHeadline: contact.role } : {}),
      ...(contact || social ? { publisher: { '@id': 'organization' } } : {}),
      ...(theme?.theme ? { theme: theme.theme } : {}),
      header: { '@id': headerId },
      ...(scheme ? { activeColorScheme: { '@id': scheme } } : {}),
      ...status,
    });
  }
  documents.push(...media.values());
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

const readFolder = async (folder, inside) => {
  const names = await readdir(join(folder, inside)).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  return Object.fromEntries(
    await Promise.all(
      names
        .filter((name) => name.endsWith('.json'))
        .sort()
        .map(async (name) => [name, await readJson(folder, `${inside}/${name}`)]),
    ),
  );
};

/**
 * Saves and publishes the globals and settings from the files in `folder`. The pages they link to must be saved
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
  const site = await gateway.get(WRITER, { id: 'site' });
  if (!site.ok) throw new Error(site.error.message);
  const { documents, problems, notes } = documentsFromGlobals(
    {
      ...files,
      menus: Object.values(await readFolder(folder, 'menus')),
      cookies: await readFolder(folder, 'cookie-list'),
    },
    { newId: idMaker(new Set()), site: site.value ?? {} },
  );
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);
  const taken = new Map(listed.value.map((row) => [row['@id'], row['@type']]));
  const clash = documents.filter((document) => taken.has(document['@id']) && taken.get(document['@id']) !== document['@type']);
  if (clash.length)
    throw new Error(`Nothing was saved: the ids ${clash.map((document) => document['@id']).join(', ')} belong to other documents`);
  const saved = documents.filter((document) => document['@type'] !== 'ImageObject' || !taken.has(document['@id']));
  await saveAndPublish(gateway, saved);
  const drafts = Object.values(await readFolder(folder, '../drafts/data/menus')).map(({ '@graph': [menu] }) => menu.name);
  return { count: saved.length, notes: [...notes, ...drafts.map((name) => `menus: the unpublished changes of "${name}" are not moved`)] };
}
