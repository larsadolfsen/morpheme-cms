import { headerOf } from '../../../../site/header.mjs';

/**
 * What the form changes in the header; undefined leaves it as it is on the site.
 * @typedef {{ menuSide?: 'start' | 'end', readingProgress?: boolean, scrollBehavior?: string }} HeaderDraft
 */

/**
 * What the form (`now`) changes from header.json as it was saved (`saved`): only what differs is in it, so the rest of
 * the page stays exactly as on the site.
 * @param {Record<string, any>} saved
 * @param {Record<string, any>} now
 * @returns {HeaderDraft}
 */
export function headerDraft(saved, now) {
  /** @type {HeaderDraft} */
  const draft = {};
  const [header, before] = [headerOf(now), headerOf(saved)];
  if (header.menuSide !== before.menuSide) draft.menuSide = header.menuSide;
  if (header.readingProgress !== before.readingProgress) draft.readingProgress = header.readingProgress;
  if (header.scrollBehavior !== before.scrollBehavior) draft.scrollBehavior = header.scrollBehavior;
  return draft;
}

/**
 * How the theme draws what the page may not have: the reading progress bar as HTML.
 * @typedef {{ readingProgress?: string }} HeaderTheme
 */

/** Every part of the header with the name: a header that changes with the window's size has one for each content. @param {ParentNode} doc @param {string} name */
const parts = (doc, name) => /** @type {HTMLElement[]} */ ([...doc.querySelectorAll(`[data-editor="${name}"]`)]);

/** @param {Document} doc @param {string} html */
function fromHtml(doc, html) {
  const box = doc.createElement('template');
  box.innerHTML = html.trim();
  return box.content;
}

/**
 * Puts what the form changes (headerDraft) into the site's page, drawn as the theme draws it (`theme`).
 * @param {Document} doc
 * @param {HeaderDraft} draft
 * @param {HeaderTheme} theme
 */
export function swapHeader(doc, draft, theme) {
  const menus = parts(doc, 'header-menu');
  const headers = parts(doc, 'header');
  if (draft.readingProgress !== undefined) {
    for (const bar of doc.querySelectorAll('.mo-app-bar__reading')) bar.remove();
    if (draft.readingProgress && theme.readingProgress) for (const header of headers) header.append(fromHtml(doc, theme.readingProgress));
  }
  if (draft.scrollBehavior) {
    const before = headers[0]?.getAttribute('data-scroll-behavior');
    for (const header of headers)
      if (header.getAttribute('data-scroll-behavior') === before) header.setAttribute('data-scroll-behavior', draft.scrollBehavior);
    const view = doc.defaultView;
    view?.dispatchEvent(new view.Event('scroll'));
  }
  if (!draft.menuSide) return;
  const end = draft.menuSide === 'end';
  const name = `mo-app-bar__${end ? 'trailing' : 'leading'}`;
  for (const menu of menus) {
    const bar = menu.closest('.mo-app-bar');
    if (!bar) continue;
    let area = bar.querySelector(`.${name}`);
    if (!area) {
      area = doc.createElement('div');
      area.className = name;
      bar.append(area);
    }
    const moved = menu.closest('[data-part]') ?? menu;
    if (end) area.append(moved);
    else area.prepend(moved);
  }
}
