// The end of a page's first section, for the layout's `<link rel="expect" blocking="render">` (Modern Web Guidance, consistent-cross-document-transitions, step 3).
// The first section is the site header plus the page's first block or paragraph: the browser waits to draw until the element that ends it is parsed, so the
// first drawing is never half made (a menu with its first items, a text with no line after it). Never the end of the page: the rest of the page streams in
// under what is drawn. The id is the CMS's, never a theme's: a theme's layout gets it from the CMS layout.

export const FIRST_SECTION_END_ID = 'mo-first-section-end';

// Elements that only hold others: the first section ends at the first element that is not one of them (or that is a block of its own, below).
const WRAPPERS = new Set(['div', 'section', 'article', 'header', 'main', 'span', 'figure', 'a']);
// A wrapper that is a block of its own: a standard block, a placed block, an image frame, a carousel.
const OWN = /\bmo-(?:block-|placed-block|image-frame|carousel\b|card\b)/;

/**
 * Puts `id="mo-first-section-end"` on the opening tag of the element that ends the first section of `html` (the page's content inside `<main>`):
 * the first element after the page's `<h1>` that is not only a wrapper, or the first such element when there is no `<h1>`. An element that has an id already
 * is passed over. Returns the html unchanged and `id: null` when there is none.
 * @param {string} html
 * @returns {{ html: string, id: string | null }}
 */
export function markFirstSectionEnd(html) {
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|<!--[\s\S]*?-->/g;
  let afterHeading = !/<h1[\s>]/i.test(html);
  let skipUntil = null;
  let m;
  while ((m = tag.exec(html))) {
    if (!m[2]) continue;
    const name = m[2].toLowerCase();
    if (skipUntil) {
      if (m[1] && name === skipUntil) skipUntil = null;
      continue;
    }
    if (!m[1] && (name === 'script' || name === 'style' || name === 'svg' || name === 'template')) {
      skipUntil = name;
      continue;
    }
    if (m[1]) {
      if (name === 'h1') afterHeading = true;
      continue;
    }
    if (!afterHeading || name === 'h1' || name === 'link' || name === 'meta') continue;
    const attributes = m[3];
    if (/\sid\s*=/.test(attributes)) continue;
    if (WRAPPERS.has(name) && !OWN.test(attributes)) continue;
    const at = m.index + 1 + name.length;
    return { html: `${html.slice(0, at)} id="${FIRST_SECTION_END_ID}"${html.slice(at)}`, id: FIRST_SECTION_END_ID };
  }
  return { html, id: null };
}
