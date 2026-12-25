import { headerBars, headerBlocks } from '../../site/header.mjs';
import { BREAKPOINTS } from '../breakpoints.mjs';
import { blocksFromMarkdown } from './markdownImport.mjs';

const SIZES = Object.keys(BREAKPOINTS);

/** The Tabs block that shows a menu in a header. @param {string} menu its `@id` */
export const menuTabs = (menu) => ({
  '@type': 'ItemList',
  componentType: 'MenuTabs',
  entryMode: 'dynamic',
  source: { '@id': menu },
  dropDowns: true,
});
const changes = (states) =>
  Object.fromEntries(
    states.slice(1).flatMap((state, index) => {
      const changed = Object.entries(state).filter(([key, value]) => value !== states[index][key]);
      return changed.length ? [[SIZES[index + 1], Object.fromEntries(changed)]] : [];
    }),
  );

/**
 * The documents of the header a site keeps in files (`src/data/header.json`, with `menu.json`): the `WPHeader`, its app bar and their
 * blocks, as the import saves them and as a site without a header in its database draws them.
 *
 * @param {{ header?: any, menu?: any }} files
 * @param {{ newId: (key: string) => string, media?: Map<string, Record<string, any>>, status?: Record<string, string> }} context
 */
export function headerDocuments({ header, menu }, { newId, media = new Map(), status = {} }) {
  const documents = [];
  const problems = [];
  const lines = new Map();
  const placed = (line) => {
    if (!lines.has(line)) {
      const made = blocksFromMarkdown(line, { slug: `header.json:${lines.size + 1}`, newId, media });
      problems.push(...made.problems);
      documents.push(...made.blocks);
      lines.set(line, made.text);
    }
    return lines.get(line);
  };
  const own = (key, block) => {
    const id = newId(`header:${key}`);
    documents.push({ ...block, '@id': id, ...status });
    return `::block{#${id}}`;
  };
  const title = own('site-title', { '@type': 'WebPageElement', componentType: 'SiteTitle' });
  const shown = menu && menu.enabled !== false;
  let menuLine;
  const links = () => {
    if (!shown) return '';
    menuLine ??= own('menu', menuTabs(newId('menu')));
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
  return {
    header: {
      '@type': 'WPHeader',
      '@id': newId('header'),
      name: 'Main header',
      text: bar,
      ...(sizes[0].readingProgress ? { readingProgress: true } : {}),
      ...(shown ? { source: { '@id': newId('menu') }, ...(sizes[0].menuSide === 'end' ? { openFrom: 'Right' } : {}) } : {}),
      ...(Object.keys(progress).length ? { breakpoints: progress } : {}),
      ...status,
    },
    documents,
    problems,
  };
}

/** The header of a site without one in its database: the documents its files make, by `@id`. @param {unknown} header @param {unknown} menu */
export function headerFromFiles(header, menu) {
  const media = new Map();
  const made = headerDocuments({ header, menu }, { newId: (key) => key, media });
  return { header: made.header, rows: new Map([...made.documents, ...media.values()].map((each) => [each['@id'], each])) };
}
