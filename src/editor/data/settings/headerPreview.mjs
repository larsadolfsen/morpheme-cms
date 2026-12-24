import { headerOf, sortedNav } from '../../../../site/header.mjs';

/** @typedef {import('../../../../site/header.mjs').NavLink} NavLink */
/** @typedef {import('../../../../site/header.mjs').NavItem} NavItem */

/**
 * The header's files as the form has them: menu.json and header.json.
 * @typedef {{ menu: Record<string, any>, header: Record<string, any> }} HeaderValues
 */

/**
 * What the form changes in the header; undefined leaves it as it is on the site. `nav` null: the menu is off (no items,
 * no menu button).
 * @typedef {{ nav?: NavItem[] | null, menuSide?: 'start' | 'end', readingProgress?: boolean, scrollBehavior?: string }} HeaderDraft
 */

/** @param {Record<string, any>} menu */
const navOf = (menu) => (menu.enabled !== false ? sortedNav(menu.items ?? []).map(linkOf) : null);
/** @param {Record<string, any>} item @returns {NavItem} */
const linkOf = ({ label = '', href = '', children }) =>
  children?.length ? { label, href, children: children.map(linkOf) } : { label, href };

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * What the form (`now`) changes from the files as they were saved (`saved`): only what differs is in it, so the rest of
 * the page stays exactly as on the site.
 * @param {HeaderValues} saved
 * @param {HeaderValues} now
 * @returns {HeaderDraft}
 */
export function headerDraft(saved, now) {
  /** @type {HeaderDraft} */
  const draft = {};
  const [nav, navBefore] = [navOf(now.menu), navOf(saved.menu)];
  if (!same(nav, navBefore)) draft.nav = nav;
  const [header, before] = [headerOf(now.header), headerOf(saved.header)];
  if (header.menuSide !== before.menuSide) draft.menuSide = header.menuSide;
  if (header.readingProgress !== before.readingProgress) draft.readingProgress = header.readingProgress;
  if (header.scrollBehavior !== before.scrollBehavior) draft.scrollBehavior = header.scrollBehavior;
  return draft;
}

/**
 * How the theme draws what the page may not have: the reading progress bar as HTML, the name of an item's sub-pages button, and the page's address (for the open page's item).
 * @typedef {{ readingProgress?: string, subpagesOf: (label: string) => string, current: string }} HeaderTheme
 */

/** @param {ParentNode} doc @param {string} name @returns {HTMLElement | null} */
const part = (doc, name) => doc.querySelector(`[data-editor="${name}"]`);

/** @param {string} current @param {string} href */
const isActive = (current, href) => current === href || (href !== '/' && current.startsWith(href));

/** @param {Element | null} a @param {NavLink} link @param {boolean} active */
function setLink(a, link, active) {
  if (!a) return;
  a.textContent = link.label;
  a.setAttribute('href', link.href);
  if (active) a.setAttribute('aria-current', 'page');
  else a.removeAttribute('aria-current');
}

/** @param {Document} doc @param {string} html */
function fromHtml(doc, html) {
  const box = doc.createElement('template');
  box.innerHTML = html.trim();
  return box.content;
}

/** @param {HTMLElement} nav @param {NavItem[]} items @param {HeaderTheme} theme */
function drawNav(nav, items, theme) {
  const list = nav.querySelector('ul');
  const rows = [...(list?.children ?? [])];
  const plain = rows.find((li) => !li.querySelector('[data-nav-toggle]'));
  const parent = rows.find((li) => li.querySelector('[data-nav-toggle]'));
  if (!list || (!plain && !parent)) return;
  const drawn = items.map((item, i) => {
    const kids = item.children ?? [];
    const li = /** @type {HTMLElement} */ (((kids.length && parent) || plain || parent).cloneNode(true));
    setLink(li.querySelector('a'), item, isActive(theme.current, item.href));
    const toggle = li.querySelector('[data-nav-toggle]');
    const menu = toggle && li.querySelector(`[id="${toggle.getAttribute('aria-controls')}"]`);
    if (!kids.length) {
      toggle?.remove();
      menu?.remove();
      return li;
    }
    if (toggle && menu) {
      menu.id = `menu-${i}`;
      toggle.setAttribute('aria-controls', menu.id);
      toggle.setAttribute('aria-label', theme.subpagesOf(item.label));
      const sub = menu.querySelector('ul');
      const one = sub?.firstElementChild;
      if (sub && one)
        sub.replaceChildren(
          ...kids.map((child) => {
            const row = /** @type {HTMLElement} */ (one.cloneNode(true));
            setLink(row.querySelector('a'), child, theme.current === child.href);
            return row;
          }),
        );
    }
    return li;
  });
  list.replaceChildren(...drawn);
}

/**
 * Puts what the form changes (headerDraft) into the site's page, drawn as the theme draws it (`theme`).
 * @param {Document} doc
 * @param {HeaderDraft} draft
 * @param {HeaderTheme} theme
 */
export function swapHeader(doc, draft, theme) {
  const nav = part(doc, 'header-nav');
  const menu = part(doc, 'header-menu');
  if (draft.nav === null) {
    nav?.remove();
    menu?.remove();
  } else if (draft.nav && nav) drawNav(nav, draft.nav, theme);
  if (draft.readingProgress !== undefined) {
    doc.querySelector('.mo-app-bar__reading')?.remove();
    if (draft.readingProgress && theme.readingProgress) part(doc, 'header')?.append(fromHtml(doc, theme.readingProgress));
  }
  if (draft.scrollBehavior) {
    part(doc, 'header')?.setAttribute('data-scroll-behavior', draft.scrollBehavior);
    const view = doc.defaultView;
    view?.dispatchEvent(new view.Event('scroll'));
  }
  const bar = menu?.closest('.mo-app-bar');
  if (draft.menuSide && menu && bar) {
    const end = draft.menuSide === 'end';
    const name = `mo-app-bar__${end ? 'trailing' : 'leading'}`;
    let area = bar.querySelector(`.${name}`);
    if (!area) {
      area = doc.createElement('div');
      area.className = name;
      bar.append(area);
    }
    if (end) area.append(menu);
    else area.prepend(menu);
  }
}
