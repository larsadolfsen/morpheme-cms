import { BREAKPOINTS } from '../../../lib/breakpoints.mjs';
import { showsMenu } from '../../../site/header.mjs';

/**
 * @typedef {import('../../../lib/breakpoints.mjs').Breakpoint} Breakpoint
 * @typedef {import('./view').TabsView} TabsView
 * @typedef {import('./view').TabView} TabView
 * @typedef {{ menu: string, offAt: Breakpoint[], row: string[], unlinked: string[], below: string[], icons: boolean, iconless: string[] }} Shown
 */

const SIZES = /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS));

/** The window sizes where a menu's submenus are off: each size keeps what the one below it has until a change in `breakpoints`.
 * @param {Record<string, any>} props @returns {Breakpoint[]} */
export function submenusOff({ dropDownsFrom, breakpoints }) {
  let on = false;
  return SIZES.filter((size) => {
    on = size === dropDownsFrom || (breakpoints?.[size]?.dropDowns ?? on);
    return !on;
  });
}

/** @param {TabView[]} tabs @returns {TabView[]} */
const withPages = (tabs) => tabs.flatMap((tab) => [tab, ...withPages(tab.pages)]);

/** What a Tabs block with `props` shows of the tabs that `draw` gives it. With submenus off, only the `row` is left.
 * @param {Record<string, any>} props @param {(props: Record<string, any>) => TabsView | null} draw @returns {Shown} */
export function shownIn(props, draw) {
  const tabsWith = (/** @type {Record<string, any>} */ change) => draw({ ...props, ...change })?.tabs ?? [];
  const named = (/** @type {TabView[]} */ tabs) => tabs.map(({ text }) => text);
  const all = tabsWith({ dropDownsFrom: 'compact' });
  return {
    menu: showsMenu(props) ? props.menu : '',
    offAt: submenusOff(props),
    row: named(all.filter(({ href }) => href !== undefined)),
    unlinked: named(all.filter(({ href }) => href === undefined)),
    below: named(withPages(all.flatMap(({ pages }) => pages))),
    icons: props.showIcons !== false,
    iconless: named(withPages(tabsWith({ showIcons: true })).filter(({ icon }) => !icon)),
  };
}

/** The names that aren't in `others`, each counted once for each item with it. @param {string[]} names @param {string[]} others */
function without(names, others) {
  const left = [...others];
  return names.filter((name) => {
    const at = left.indexOf(name);
    if (at >= 0) left.splice(at, 1);
    return at < 0;
  });
}

/** @param {string[]} was @param {string[]} now */
const added = (was, now) => (now.length > was.length ? without(now, was) : []);

/** The dialogs a change of a Tabs block, or of the menu it shows, opens before it's made. `place` says where the block is.
 * @param {Shown} was @param {Shown} now
 * @param {{ say: import('../../i18n').Messages['blocks']['tabs'], locale: string, place?: string }} words
 * @returns {import('../../blocks').Warning[]} */
export function warningsOf(was, now, { say, locale, place }) {
  const list = (/** @type {string[]} */ names) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(names);
  const sameMenu = was.menu === now.menu;
  const offInMore = now.offAt.some((size) => !was.offAt.includes(size));
  const hidden = now.offAt.length ? added(sameMenu && !offInMore ? was.unlinked : [], now.unlinked) : [];
  const leftRow = without(was.row, now.row);
  const moved = now.offAt.length && sameMenu ? added(was.below, now.below).filter((name) => leftRow.includes(name)) : [];
  const iconless = now.icons ? added(sameMenu && was.icons ? was.iconless : [], now.iconless) : [];
  const everywhere = now.offAt.length === SIZES.length;
  const sizes = everywhere ? '' : list(now.offAt.map((size) => say.windows[size]));
  return [
    ...(hidden.length ? [{ title: say.hidden(list(hidden)), text: say.hiddenWhy(hidden.length, sizes, place) }] : []),
    ...(moved.length ? [{ title: say.hidden(list(moved)), text: say.movedWhy(moved.length, sizes, place) }] : []),
    ...(iconless.length ? [{ title: say.missingIcons, text: say.noIcon(list(iconless), iconless.length) }] : []),
  ];
}
