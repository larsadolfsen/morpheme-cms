import { MARKER_TAG, parseMarker } from './section-marker.mjs';

export const MARKER = String.raw`(${MARKER_TAG})\s*`;
export const LABEL = String.raw`(?:<p class="mo-typescale-label-medium">(?:(?!<\/p>)[\s\S])*<\/p>\s*)?`;
const START = new RegExp(`${MARKER}${LABEL}<h[12]\\b`, 'g');
const NEXT = new RegExp(`(?:${MARKER})?${LABEL}<h[12]\\b`);
const MARKERS = new RegExp(MARKER, 'g');

const withoutMarkers = (html) => html.replace(MARKERS, '');

/** The text's HTML as runs: { color, html } with the marker removed; color is null for text outside a coloured section. A section
 * with an image or a width has them too (`image`, `alt`, `width`), and `color` '' when it has no colour. A marker with an
 * unknown colour and no image, or not followed by an H1 or H2, is dropped. Without any coloured section, the HTML is
 * returned as it came, in one run.
 * @param {string} html
 * @returns {{ color: string | null, image?: string, alt?: string, width?: 'full', html: string }[]} */
export function sectionsOf(html) {
  /** @type {{ color: string | null, image?: string, alt?: string, width?: 'full', html: string }[]} */
  const runs = [];
  let from = 0;
  const plain = (to) => {
    const text = withoutMarkers(html.slice(from, to));
    if (text.trim()) runs.push({ color: null, html: text });
  };
  for (const m of html.matchAll(START)) {
    const settings = parseMarker(m[1]);
    if (m.index < from || !settings) continue;
    const heading = m.index + m[0].length;
    const next = html.slice(heading).search(NEXT);
    const to = next < 0 ? html.length : heading + next;
    plain(m.index);
    const { color, image, alt, width } = settings;
    runs.push({
      color,
      ...(image ? { image, ...(alt ? { alt } : {}) } : {}),
      ...(width ? { width } : {}),
      html: withoutMarkers(html.slice(m.index, to)),
    });
    from = to;
  }
  if (!runs.length) return [{ color: null, html: withoutMarkers(html) }];
  plain(html.length);
  return runs;
}

/** The text before its first section starts (a marker, a label or an H1 or H2), and the rest from there. Without a heading
 * the whole text is the intro. For a page whose coloured H1 panel holds the header and this intro (PageLayout.astro).
 * @param {string} html
 * @returns {{ intro: string, rest: string }} */
export function introOf(html) {
  const at = html.search(NEXT);
  return at < 0 ? { intro: html, rest: '' } : { intro: html.slice(0, at), rest: html.slice(at) };
}

/** The classes of a section on the site (blocks.css): its colour, an image behind it and the whole width of the window.
 * @param {string | null} color @param {{ image?: string, width?: string }} [settings] */
export const sectionClass = (color, settings = {}) =>
  [
    'mo-text-section',
    color && `mo-is-${color}`,
    color && color !== 'surface' && 'mo-is-colored',
    settings.image && 'mo-has-image',
    settings.width === 'full' && 'mo-is-full',
  ]
    .filter(Boolean)
    .join(' ');

const BREAK = /<hr\s*\/?>/i;
const HEADING = /^<h2(?:\s[^>]*)?>([\s\S]*?)<\/h2>/i;

/**
 * Splits the footer's text, as HTML, into what the footer places: the lead (before the first heading), one column for each
 * heading (the heading and everything up to the next), and the bottom (after the last thematic break).
 * @param {string} html
 * @returns {{ lead: string, columns: { heading: string, html: string }[], bottom: string }}
 */
export function footerParts(html) {
  const cut = html.split(BREAK);
  const bottom = cut.length > 1 ? (cut.pop() ?? '').trim() : '';
  const [lead, ...rest] = cut.join('').split(/(?=<h2[\s>])/i);
  const parts = lead.startsWith('<h2') ? [lead, ...rest] : rest;
  return {
    lead: lead.startsWith('<h2') ? '' : lead.trim(),
    columns: parts.map((part) => {
      const [, heading = ''] = part.trim().match(HEADING) ?? [];
      return { heading, html: part.trim().replace(HEADING, '').trim() };
    }),
    bottom,
  };
}
