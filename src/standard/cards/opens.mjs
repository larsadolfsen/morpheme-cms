export const OPENS = ['none', 'lightbox', 'gallery', 'link'];

const THEME_DEFAULT = 'lightbox';

/**
 * How the image of an image entry opens: the block's `imageOpensIn`, else the theme's default, the lightbox. `gallery` opens the lightbox
 * until the gallery page exists. `link` follows the entry's own `url`, which a card with a `url` does anyway.
 * @param {unknown} setting
 * @returns {'none' | 'lightbox' | 'link'}
 */
export function opensOf(setting) {
  const way = OPENS.find((o) => o === setting) ?? THEME_DEFAULT;
  return way === 'gallery' ? 'lightbox' : way;
}
