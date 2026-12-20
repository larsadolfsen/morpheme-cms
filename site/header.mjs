import { blocksIn } from '../lib/blocks.mjs';
import { BREAKPOINTS } from '../lib/breakpoints.mjs';

/** @typedef {import('../lib/breakpoints.mjs').Breakpoint} Breakpoint */

/** @typedef {'SmallAppBar' | 'MediumFlexibleAppBar' | 'LargeFlexibleAppBar' | 'SearchAppBar'} AppBar */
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

const APP_BARS = /** @type {const} */ (['SmallAppBar', 'MediumFlexibleAppBar', 'LargeFlexibleAppBar', 'SearchAppBar']);

const SEARCH_LINE = /data-block="search"/;

/**
 * The header's text split by lines (each block is a line of its own): the Search block's lines, always in the bar, and the rest, the
 * buttons, which are in the bar from 600 dp up and at the bottom of the navigation drawer.
 * @param {string} text
 * @returns {{ search: string, searchLabel: string, actions: string }}
 */
export function headerBlocks(text) {
  const lines = text.split('\n');
  const search = lines.filter((line) => SEARCH_LINE.test(line)).join('\n');
  return {
    search,
    searchLabel: String(blocksIn(search)[0]?.props.name ?? '').trim(),
    actions: lines.filter((line) => !SEARCH_LINE.test(line)).join('\n'),
  };
}

/** @typedef {{ label: string, href: string }} NavLink */
/** @typedef {NavLink & { children?: NavLink[] }} NavItem */

/**
 * The main menu's items (menu.json) as the header draws them: the sub-items in alphabetical order (Danish order: ae, oe and aa letters last).
 * @template {NavItem} T
 * @param {T[]} items
 * @returns {T[]}
 */
export const sortedNav = (items) =>
  items.map((item) =>
    item.children ? { ...item, children: [...item.children].sort((a, b) => a.label.localeCompare(b.label, 'da')) } : item,
  );
