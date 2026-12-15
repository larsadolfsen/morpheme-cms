export const MAX_BUTTONS = 5;

export const HYSTERESIS = 8;

/**
 * Whether the choices are drawn as buttons.
 * @param {number[]} widths each button's natural width (its padding, its icon and gap, its label), in px
 * @param {number} width the width the group gets, in px
 * @param {number} gap the space between two buttons, in px
 * @param {boolean} [wasButtons] the group is drawn as buttons now (a list needs HYSTERESIS more to become buttons)
 * @returns {boolean}
 */
export function fitsAsButtons(widths, width, gap, wasButtons = false) {
  const n = widths.length;
  if (n === 0 || n > MAX_BUTTONS || !(width > 0)) return false;
  const needed = Math.max(...widths) * n + (n - 1) * gap;
  return needed <= width - (wasButtons ? 0 : HYSTERESIS);
}
