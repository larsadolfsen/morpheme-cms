import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { headerBars, headerBlocks } from '../../site/header.mjs';
import { BREAKPOINTS } from '../breakpoints.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { saveAndPublish, WRITER } from './transfer.mjs';

const EXTERNAL = /^https?:\/\//;
const camelRoles = (roles = {}) =>
  Object.fromEntries(Object.entries(roles).map(([name, value]) => [name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
const SIZES = Object.keys(BREAKPOINTS);
const changes = (states) =>
  Object.fromEntries(
    states.slice(1).flatMap((state, index) => {
      const changed = Object.entries(state).filter(([key, value]) => value !== states[index][key]);
      return changed.length ? [[SIZES[index + 1], Object.fromEntries(changed)]] : [];
    }),
  );
const FILES = {
  menu: 'menu.json',
  mobileMenu: 'mobile-menu.json',
  footer: 'footer.json',
  header: 'header.json',
  contact: 'contact.json',
  social: 'social.json',
  theme: 'theme.json',
  colors: 'colors.json',
};

/**
 * The documents of the globals and settings a site kept in files before the database (`src/data/menu.json`, `mobile-menu.json`,
 * `footer.json`, `header.json`, `contact.json`, `social.json`, `theme.json` and `colors.json`). Anything that can't move is in `problems`, and
 * anything that moves changed or stays behind is in `notes`.
 * @param {{ menu?: any, mobileMenu?: any, footer?: any, header?: any, contact?: any, social?: any, theme?: any, colors?: any }} files
 * @param {{ newId: (key: string) => string, pages: Map<string, { id: string, name: string }>, site?: Record<string, any> }} context
 *   pages: the site's pages by `url`; site: the saved `site` row, which keeps its other fields
 */
export function documentsFromGlobals({ menu, mobileMenu, footer, header, contact, social, theme, colors }, { newId, pages, site = {} }) {
  const documents = [];
  const problems = [];
  const notes = [];
  const status = { creativeWorkStatus: 'Published' };
  const media = new Map();
  const textOf = (source, slug) => {
    const {
      documents: [page, ...blocks],
      problems: found,
    } = documentsFromMarkdown(`---\n\n---\n${source}`, { kind: 'page', slug, newId, media });
    problems.push(...found);
    documents.push(...blocks);
    return page.text ?? '';
  };

  const entry = (global, { label, href, children }, key, { internalOnly }) => {
    const external = EXTERNAL.test(href);
    const page = external ? undefined : pages.get(href);
    if (internalOnly && !page && !href.startsWith('/'))
      problems.push(`${global}: "${label}" goes to ${href}, and a mobile menu item must be a page of the site`);
    else if (!external && !page)
      notes.push(`${global}: "${label}" goes to ${href}, which isn't a page in the database, so its address is stored`);
    return {
      '@type': 'SiteNavigationElement',
      '@id': newId(key),
      ...(label && label !== page?.name ? { name: label } : {}),
      ...(page ? { about: { '@id': page.id } } : { url: href }),
      ...(children?.length
        ? { hasPart: children.map((child, index) => entry(global, child, `${key}:${index + 1}`, { internalOnly })) }
        : {}),
    };
  };

  const navigation = (id, name, file, { internalOnly = false, openFrom } = {}) => {
    if (!file) return;
    documents.push({
      '@type': 'SiteNavigationElement',
      '@id': id,
      name,
      hasPart: (file.items ?? []).map((item, index) => entry(id, item, `${id}:${index + 1}`, { internalOnly })),
      ...(openFrom ? { openFrom } : {}),
      ...status,
    });
  };
  navigation('menu', 'Main menu', menu, { openFrom: header?.menuSide === 'end' ? 'Right' : undefined });
  navigation('mobile-menu', 'Mobile menu', mobileMenu, { internalOnly: true });

  if (footer) documents.push({ '@type': 'WPFooter', '@id': 'footer', text: textOf(footer.text ?? '', 'footer.json'), ...status });

  const headerId = [menu, mobileMenu, footer, header, contact, social, theme, colors].some(Boolean) && newId('header');
  if (headerId) {
    const lines = new Map();
    const placed = (line) => {
      if (!lines.has(line)) lines.set(line, textOf(line, `header.json:${lines.size + 1}`));
      return lines.get(line);
    };
    const own = (key, block) => {
      const id = newId(`header:${key}`);
      documents.push({ ...block, '@id': id, ...status });
      return `::block{#${id}}`;
    };
    const title = own('site-title', { '@type': 'WebPageElement', componentType: 'SiteTitle' });
    let menuLine;
    const links = () => {
      if (!menu || menu.enabled === false) return '';
      menuLine ??= own('menu', {
        '@type': 'ItemList',
        componentType: 'MenuTabs',
        entryMode: 'dynamic',
        source: { '@id': 'menu' },
        dropDowns: true,
      });
      return menuLine;
    };
    const bars = headerBars(header);
    const sizes = SIZES.map((size, index) => bars.findLast((bar) => SIZES.indexOf(bar.from) <= index).header);
    const states = sizes.map(({ componentType, scrollBehavior, text }, index) => {
      const small = componentType === 'SmallAppBar';
      const { search, actions } = headerBlocks(text);
      return {
        componentType,
        leading: small ? title : '',
        center: small ? (index >= SIZES.indexOf('large') ? links() : '') : title,
        trailing: `${search}\n${actions}`
          .split('\n')
          .filter((line) => line.trim())
          .map(placed)
          .join('\n\n'),
        centerAlignment: small ? 'Trailing' : 'Leading',
        scrollBehavior,
      };
    });
    const base = Object.entries(states[0]).filter(([, value]) => value && value !== 'Leading' && value !== 'Sticky');
    const changed = changes(states);
    const bar = own('app-bar', {
      '@type': 'WebPageElement',
      ...Object.fromEntries(base),
      ...(Object.keys(changed).length ? { breakpoints: changed } : {}),
    });
    const progress = changes(sizes.map(({ readingProgress }) => ({ readingProgress })));
    documents.push({
      '@type': 'WPHeader',
      '@id': headerId,
      name: 'Main header',
      text: bar,
      ...(sizes[0].readingProgress ? { readingProgress: true } : {}),
      ...(Object.keys(progress).length ? { breakpoints: progress } : {}),
      ...status,
    });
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

  const { source, harmony, variant, contrast, secondary, tertiary, kept, sourceLocked } = colors?.dynamic ?? {};
  const scheme = colors && newId('color-scheme');
  if (colors) {
    documents.push({
      '@type': 'ColorScheme',
      '@id': scheme,
      name: 'Site colors',
      ...(source ? { colorSource: source } : {}),
      ...(variant && variant !== 'tonalSpot' ? { variant } : {}),
      ...(harmony === 'custom' ? { harmony, secondary, tertiary } : {}),
      colors: { light: camelRoles(colors.light), dark: camelRoles(colors.dark) },
      ...status,
    });
    const left = Object.entries({
      harmony: harmony === 'custom' ? undefined : harmony,
      contrast: contrast === 'standard' ? undefined : contrast,
      kept,
      sourceLocked,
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
  const pages = new Map(listed.value.filter((row) => row.url).map((row) => [row.url, { id: row['@id'], name: row.name }]));
  const site = await gateway.get(WRITER, { id: 'site' });
  if (!site.ok) throw new Error(site.error.message);
  const { documents, problems, notes } = documentsFromGlobals(files, { newId: idMaker(new Set()), pages, site: site.value ?? {} });
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);
  const taken = new Map(listed.value.map((row) => [row['@id'], row['@type']]));
  const clash = documents.filter((document) => taken.has(document['@id']) && taken.get(document['@id']) !== document['@type']);
  if (clash.length)
    throw new Error(`Nothing was saved: the ids ${clash.map((document) => document['@id']).join(', ')} belong to other documents`);
  const saved = documents.filter((document) => document['@type'] !== 'ImageObject' || !taken.has(document['@id']));
  await saveAndPublish(gateway, saved);
  return { count: saved.length, notes };
}
