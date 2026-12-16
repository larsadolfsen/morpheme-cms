import { materialNameOf } from './materialIconMap.mjs';

export const BRANDS = /** @type {const} */ (['facebook', 'x', 'linkedin', 'pinterest', 'github', 'google']);

/** The brand an icon name draws: its name in the brand pack, or undefined for any other icon.
 * @param {string} name @returns {(typeof BRANDS)[number] | undefined} */
export function brandOf(name) {
  const mapped = materialNameOf(name);
  const brand = mapped && 'brand' in mapped ? mapped.brand : undefined;
  return brand && /** @type {readonly string[]} */ (BRANDS).includes(brand) ? /** @type {(typeof BRANDS)[number]} */ (brand) : undefined;
}
