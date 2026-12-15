/** @typedef {'compact' | 'medium' | 'expanded' | 'large' | 'extraLarge'} Breakpoint */

export const BREAKPOINTS = /** @type {const} */ ({ compact: 0, medium: 600, expanded: 840, large: 1200, extraLarge: 1600 });

/** The media query for a window at least as wide as a breakpoint, in rem as the CSS writes it.
 * @param {Exclude<Breakpoint, 'compact'>} name */
export const atLeast = (name) => `(width >= ${BREAKPOINTS[name] / 16}rem)`;

/** The breakpoint a window `width` px wide is in.
 * @param {number} width
 * @returns {Breakpoint} */
export function breakpointOf(width) {
  const names = /** @type {Breakpoint[]} */ (Object.keys(BREAKPOINTS));
  return names.findLast((name) => width >= BREAKPOINTS[name]) ?? 'compact';
}
