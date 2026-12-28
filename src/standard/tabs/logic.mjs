import { BREAKPOINTS } from '../../../lib/breakpoints.mjs';
import { showsMenu } from '../../../site/header.mjs';

/**
 * @typedef {import('../../../lib/breakpoints.mjs').Breakpoint} Breakpoint
 * @typedef {import('./view').TabsView} TabsView
 * @typedef {import('./view').TabView} TabView
 * @typedef {{ menu: string, offAt: Breakpoint[], unlinked: string[], icons: boolean, mixed: boolean, iconless: string[] }} Shown
 */

/** The window sizes where a menu's submenus are off: each size keeps what the one below it has until a change in `breakpoints`.
 * @param {Record<string, any>} props @returns {Breakpoint[]} */
export function submenusOff({ dropDownsFrom, breakpoints }) {
  let on = false;
  return /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS)).filter((size) => {
    on = size === dropDownsFrom || (breakpoints?.[size]?.dropDowns ?? on);
    return !on;
  });
}

/** @param {TabView[]} tabs @returns {TabView[]} */
const withPages = (tabs) => tabs.flatMap((tab) => [tab, ...withPages(tab.pages)]);

/** What a Tabs block with `props` shows of the tabs that `draw` gives it: the items with no link, and the ones with no icon.
 * @param {Record<string, any>} props @param {(props: Record<string, any>) => TabsView | null} draw @returns {Shown} */
export function shownIn(props, draw) {
  const tabsWith = (/** @type {Record<string, any>} */ change) => draw({ ...props, ...change })?.tabs ?? [];
  const drawn = withPages(tabsWith({ showIcons: true }));
  const iconless = drawn.filter(({ icon }) => !icon).map(({ text }) => text);
  return {
    menu: showsMenu(props) ? props.menu : '',
    offAt: submenusOff(props),
    unlinked: tabsWith({ dropDownsFrom: 'compact' })
      .filter(({ href }) => href === undefined)
      .map(({ text }) => text),
    icons: props.showIcons !== false,
    mixed: iconless.length < drawn.length,
    iconless,
  };
}

/** @param {string[]} was @param {string[]} now */
function added(was, now) {
  if (now.length <= was.length) return [];
  const others = now.filter((name) => !was.includes(name));
  return others.length ? others : now;
}

/** The dialogs a change of a Tabs block, or of the menu it shows, opens before it's made. `place` says where the block is.
 * @param {Shown} was @param {Shown} now
 * @param {{ say: import('../../i18n').Messages['blocks']['tabs'], locale: string, place?: string }} words
 * @returns {import('../../blocks').Warning[]} */
export function warningsOf(was, now, { say, locale, place }) {
  const list = (/** @type {string[]} */ names) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(names);
  const sameMenu = was.menu === now.menu;
  const offInMore = now.offAt.some((size) => !was.offAt.includes(size));
  const hidden = now.offAt.length ? added(sameMenu && !offInMore ? was.unlinked : [], now.unlinked) : [];
  const beside = now.icons && now.mixed ? added(sameMenu ? was.iconless : [], now.iconless) : [];
  const iconless = now.icons && !was.icons ? now.iconless : beside;
  const everywhere = now.offAt.length === Object.keys(BREAKPOINTS).length;
  const sizes = everywhere ? '' : list(now.offAt.map((size) => say.windows[size]));
  return [
    ...(hidden.length ? [{ title: say.hidden(list(hidden)), text: say.hiddenWhy(hidden.length, sizes, place) }] : []),
    ...(iconless.length ? [{ title: say.missingIcons, text: say.noIcon(list(iconless), iconless.length) }] : []),
  ];
}
