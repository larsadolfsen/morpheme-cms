/** @typedef {'compact' | 'medium' | 'expanded' | 'large' | 'extraLarge'} Breakpoint */

export const BREAKPOINTS = /** @type {const} */ ({ compact: 0, medium: 600, expanded: 840, large: 1200, extraLarge: 1600 });

export const SIZES = /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS));

/** The media query for a window at least as wide as a breakpoint, in rem as the CSS writes it.
 * @param {Exclude<Breakpoint, 'compact'>} name */
export const atLeast = (name) => `(width >= ${BREAKPOINTS[name] / 16}rem)`;

/** The breakpoint a window `width` px wide is in.
 * @param {number} width
 * @returns {Breakpoint} */
export function breakpointOf(width) {
  return SIZES.findLast((name) => width >= BREAKPOINTS[name]) ?? 'compact';
}

/** The window sizes where a setting is on: from the size `from`, and each size keeps what the one below it has until its change of `key` in
 * `breakpoints` gives it another. It's on where that change is `value`.
 * @param {Breakpoint | '' | undefined} from
 * @param {Record<string, any> | undefined} breakpoints
 * @param {string} key @param {unknown} value
 * @returns {Breakpoint[]} */
export function sizesOn(from, breakpoints, key, value) {
  let on = false;
  return SIZES.filter((size) => {
    const change = breakpoints?.[size]?.[key];
    return (on = size === from || (change === undefined ? on : change === value));
  });
}
