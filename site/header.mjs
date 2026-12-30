import { BLOCK_LINE, splitBlocks } from '../lib/blocks.mjs';
import { BREAKPOINTS } from '../lib/breakpoints.mjs';
import { blockTypeOf } from '../lib/itemList.mjs';

/** @typedef {import('../lib/breakpoints.mjs').Breakpoint} Breakpoint */

/** @typedef {'SmallAppBar' | 'MediumFlexibleAppBar' | 'LargeFlexibleAppBar'} AppBar */
/** @typedef {{ componentType: AppBar, text: string, menuSide: 'start' | 'end', readingProgress: boolean, scrollBehavior: 'Sticky' | 'Static' | 'HideOnScroll' }} Header */

/**
 * Reads src/data/header.json's content. Missing or wrong → defaults.
 * @param {unknown} raw
 * @returns {Header}
 */
export function headerOf(raw) {
  const data = raw && typeof raw === 'object' ? /** @type {Record<string, any>} */ (raw) : {};
  return {
    componentType: APP_BARS.find((bar) => bar === data.componentType) ?? 'SmallAppBar',
    text: typeof data.text === 'string' ? data.text : '',
    menuSide: data.menuSide === 'end' ? 'end' : 'start',
    readingProgress: data.readingProgress === true,
    scrollBehavior: data.scrollBehavior === 'Static' || data.scrollBehavior === 'HideOnScroll' ? data.scrollBehavior : 'Sticky',
  };
}

const CHANGEABLE = /** @type {const} */ (['componentType', 'text', 'scrollBehavior', 'readingProgress']);

/**
 * The header at each window size (docs: breakpoints, "Header, footer, and supporting pane"): compact is the base, and each breakpoint of header.json's
 * `breakpoints` holds the changes from there up, added to the size before it. A size whose changes alter nothing, or a name that is not a
 * breakpoint, gives no bar. Each bar is in use from its breakpoint up to the next bar's.
 * @param {unknown} raw
 * @returns {{ from: Breakpoint, until: Breakpoint | undefined, header: Header }[]}
 */
export function headerBars(raw) {
  const data = raw && typeof raw === 'object' ? /** @type {Record<string, any>} */ (raw) : {};
  const changes = data.breakpoints && typeof data.breakpoints === 'object' ? data.breakpoints : {};
  /** @type {{ from: Breakpoint, header: Header }[]} */
  const bars = [{ from: 'compact', header: headerOf(raw) }];
  for (const name of /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS)).slice(1)) {
    const change = changes[name];
    if (!change || typeof change !== 'object') continue;
    const before = /** @type {Header} */ (bars.at(-1)?.header);
    const header = headerOf({
      ...before,
      ...Object.fromEntries(CHANGEABLE.filter((key) => key in change).map((key) => [key, change[key]])),
    });
    if (JSON.stringify(header) !== JSON.stringify(before)) bars.push({ from: name, header });
  }
  return bars.map((bar, i) => ({ ...bar, until: bars[i + 1]?.from }));
}

const APP_BARS = /** @type {const} */ (['SmallAppBar', 'MediumFlexibleAppBar', 'LargeFlexibleAppBar']);

const SEARCH_LINE = /data-block="search"/;

/**
 * The header's text split by lines (each block is a line of its own): the Search block's lines and the rest, the buttons, which are
 * in the bar and at the bottom of the navigation drawer.
 * @param {string} text
 * @returns {{ search: string, actions: string }}
 */
export function headerBlocks(text) {
  const lines = text.split('\n');
  const search = lines.filter((line) => SEARCH_LINE.test(line)).join('\n');
  return {
    search,
    actions: lines.filter((line) => !SEARCH_LINE.test(line)).join('\n'),
  };
}

/** @typedef {{ name: string, url?: string, icon?: string, opensInNewTab?: boolean, hasPart?: NavItem[] }} NavItem */

/**
 * A menu's items as they are drawn: an item shows its own label or its page's name, and opens its page's address or its own.
 * One with nothing to open, like an item whose page isn't published, is left out.
 *
 * @param {Record<string, any>[] | undefined} items
 * @param {Map<string, { name: string, url?: string }>} pages the published pages by `@id`
 * @returns {NavItem[]}
 */
export function navItems(items, pages) {
  return (items ?? []).flatMap((item) => {
    const page = pages.get(item.about?.['@id']);
    const name = item.name ?? page?.name;
    const url = item.about ? page?.url : item.url;
    const hasPart = navItems(item.hasPart, pages);
    if (!name || (!url && !hasPart.length)) return [];
    return [
      {
        name,
        ...(url ? { url } : {}),
        ...(item.icon ? { icon: item.icon } : {}),
        ...(item.opensInNewTab ? { opensInNewTab: true } : {}),
        ...(hasPart.length ? { hasPart } : {}),
      },
    ];
  });
}

const SIZES = /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS));
const PLACED = /data-block="(search|tabs|buttons)"/;

/** A header or app bar with the changes of its `breakpoints` up to the size at `index`. @param {Record<string, any>} doc @param {number} index */
const at = (doc, index) => SIZES.slice(1, index + 1).reduce((state, size) => ({ ...state, ...doc.breakpoints?.[size] }), doc);

/** @param {unknown} text */
const blockIds = (text) => [...String(text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]);

/**
 * The site's main menu is the one its default header shows: its first Tabs block with a menu's, else the header's own `source`.
 *
 * @param {Record<string, any>} header the WPHeader
 * @param {Map<string, Record<string, any>>} rows its app bars and blocks by `@id`
 * @returns {string | undefined} the menu's `@id`
 */
export function mainMenuId(header, rows) {
  const tabs = blockIds(header.text)
    .flatMap((bar) => ['leading', 'center', 'trailing'].flatMap((area) => blockIds(rows.get(bar)?.[area])))
    .map((id) => rows.get(id))
    .find((block) => block && blockTypeOf(block) === 'tabs' && block.entryMode === 'dynamic' && block.source?.['@id']);
  return tabs?.source?.['@id'] ?? header.source?.['@id'];
}

/** Whether a Tabs block shows a menu instead of its own tabs. @param {Record<string, any>} props */
export const showsMenu = (props) => props.entryMode === 'dynamic' && !!props.menu;

/** Whether the address `href` is the open page or the section it is in. @param {string | undefined} current @param {string} href */
export const inSection = (current, href) => current === href || (href !== '/' && !!current?.startsWith(href));

/**
 * An area's drawn text in runs of lines: one for each block that has its own place in the header (`search`, `tabs`, `buttons`),
 * and one for everything between them.
 * @param {string} text
 * @returns {{ kind: string | undefined, text: string }[]}
 */
function headerParts(text) {
  /** @type {{ kind: string | undefined, text: string }[]} */
  const parts = [];
  for (const line of text.split('\n')) {
    const kind = line.match(PLACED)?.[1];
    const last = parts.at(-1);
    if (last && (!line.trim() || last.kind === kind)) last.text += `\n${line}`;
    else if (line.trim()) parts.push({ kind, text: line });
  }
  return parts;
}

/**
 * The runs of equal values from the size at `start` to before the one at `end`. A run has `from` and `until` only where it
 * starts or ends inside that range.
 * @template T
 * @param {T[]} values one for each size
 */
function runs(values, start = 0, end = SIZES.length) {
  /** @type {{ start: number, end: number, value: T }[]} */
  const found = [];
  for (let i = start; i < end; i++) {
    const last = found.at(-1);
    if (last && JSON.stringify(last.value) === JSON.stringify(values[i])) last.end = i + 1;
    else found.push({ start: i, end: i + 1, value: values[i] });
  }
  return found.map((run) => ({
    start: run.start,
    end: run.end,
    from: run.start > start ? SIZES[run.start] : undefined,
    until: run.end < end ? SIZES[run.end] : undefined,
    value: run.value,
  }));
}

/**
 * The app bars a header draws. A bar is drawn once for all the sizes it stays the same at; inside it, each area and the menu
 * button have one variant for each content they have (`from` and `until` say at which sizes). The menu button's text is the
 * buttons it repeats in the drawer; it is left out from large upward where a Tabs block shows a menu in the header.
 * @param {Record<string, any>} header the WPHeader
 * @param {Map<string, Record<string, any>>} rows its app bars by `@id`
 * @param {(text: string) => string} drawn an area's text with its `::block{#id}` lines as the blocks' divs
 */
export function headerLayout(header, rows, drawn) {
  const sizes = SIZES.map((_, index) => {
    const state = at(header, index);
    const bars = blockIds(state.text)
      .map((id) => rows.get(id))
      .filter((bar) => String(bar?.componentType).endsWith('AppBar'))
      .map((bar) => {
        const each = at(/** @type {Record<string, any>} */ (bar), index);
        const [leading, center, trailing] = [each.leading, each.center, each.trailing].map((text) => drawn(text ?? ''));
        return { id: each['@id'], bar: each, areas: { leading, center, trailing } };
      });
    const lines = bars.flatMap(({ areas }) => Object.values(areas).flatMap((text) => text.split('\n')));
    return {
      header: state,
      bars,
      hasTabs: splitBlocks(lines.join('\n'), ['tabs']).some(({ type, props }) => type === 'tabs' && showsMenu(props)),
      actions: [...new Set(lines.filter((line) => line.includes('data-block="buttons"')))].join('\n\n'),
    };
  });
  const ids = sizes.reduce((order, { bars }) => {
    let next = 0;
    for (const { id } of bars) {
      const found = order.indexOf(id);
      if (found < 0) order.splice(next, 0, id);
      next = (found < 0 ? next : found) + 1;
    }
    return order;
  }, /** @type {string[]} */ ([]));
  return ids.flatMap((id) => {
    const each = sizes.map(({ bars }) => bars.find((bar) => bar.id === id));
    const states = sizes.map(({ header: state, bars }, index) => {
      const found = each[index];
      if (!found) return null;
      const order = bars.indexOf(found);
      const { bar } = found;
      const { componentType, scrollBehavior } = headerOf(bar);
      const source = order === 0 ? state.source?.['@id'] : undefined;
      return {
        componentType,
        scrollBehavior,
        centerAlignment: bar.centerAlignment,
        containerColor: bar.containerColor,
        readingProgress: order === bars.length - 1 && state.readingProgress === true,
        menu: source && { source, side: state.openFrom === 'Right' ? 'end' : 'start' },
      };
    });
    return runs(states)
      .filter((run) => run.value)
      .map(({ start, end, from, until, value }) => {
        const area = (name) =>
          runs(
            each.map((bar) => bar?.areas[name]),
            start,
            end,
          ).flatMap((run) => (run.value ? [{ from: run.from, until: run.until, parts: headerParts(run.value) }] : []));
        const menus = runs(
          sizes.map(({ hasTabs, actions }, index) => (index >= SIZES.indexOf('large') && hasTabs ? null : actions)),
          start,
          end,
        ).flatMap((run) => (run.value === null ? [] : [{ from: run.from, until: run.until, text: run.value }]));
        return {
          .../** @type {NonNullable<(typeof states)[number]>} */ (value),
          from,
          until,
          menuVariants: value?.menu ? menus : [],
          leading: area('leading'),
          center: area('center'),
          trailing: area('trailing'),
        };
      });
  });
}
