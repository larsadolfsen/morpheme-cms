// The names the site's page transitions share (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the site's transitions are
// theme/styles/transitions.css and this file; a block never writes its own). A cross-document view transition carries one of these types, so the CSS
// can tell a move forward (to a deeper page, towards the inline end) from a move backward (Back, a shallower page), as M3's Forward and backward asks.
// Which one a move is, is decided in the new page's <head> before its first paint (transitionTypeScript, below), with the reduced-motion question every transition asks the same way.

// `top-level` is a move between two destinations of the header (M3, Top level: "navigate between top-level destinations"), `forward` and `backward` one between
// consecutive levels of the site, `container-transform` the move of a card's image into the page it opens (and back), M3's hero moment, `container-transform-in-page` the same move inside one page (the Lightbox opening from an item and closing into it, over a page that stays), and `lateral-next` and
// `lateral-previous` the slide between peers (M3, Lateral: "tabs, carousels and image galleries") towards the next one and towards the previous one; `tab-next` and `tab-previous` are the same slide for the content of a screen's or a component's tabs (M3, Tabs), on the default spatial spring.
export const TRANSITION_TYPES = [
  'top-level',
  'forward',
  'backward',
  'container-transform',
  'container-transform-in-page',
  'lateral-next',
  'lateral-previous',
  'tab-next',
  'tab-previous',
] as const;
export type TransitionType = (typeof TRANSITION_TYPES)[number];

/** The name the one image that moves from a card to its page (and back) has on both pages (theme/styles/transitions.css reads it). */
export const HERO_NAME = 'mo-hero';
/** The id of the page's first image (rehypeResponsiveImages, site/images.mjs): the hero a card's image moves into. A card's image (theme/blocks/cards, posts and carousel) has the attribute `data-mo-hero` instead, since a list has many. */
export const HERO_ID = 'mo-hero';
/** Where the old page tells the new one which card moved (a session's storage: the two pages share no memory). */
export const HERO_KEY = 'mo-hero';

/** The visitor's own setting (M3, Applying transitions: with reduced motion a transition uses "subtle fades instead of intense sliding or scaling"). */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Whether the visitor has asked for reduced motion: the page then fades instead of sliding (theme/styles/transitions.css). Without a browser, it has. */
export function transitionsReduced(): boolean {
  if (typeof matchMedia !== 'function') return true;
  return matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Runs `update`, the change of what the page shows, as a view transition of this document with the type `top-level`, `forward`, `backward`, `container-transform`, `container-transform-in-page`, `lateral-next` or `lateral-previous`: the one mechanism
 * of the site's page transitions (theme/styles/transitions.css reads the type, the same rules as for a move between two pages), for a change that is no navigation of its own:
 * the Carousel's Show all page (theme/ui/pageView.ts; docs/superpowers/plans/2026-12-01-carousel-show-all-page.md, 4), the Lightbox's opening and closing (transitionHero, below) and the editor's move between
 * the main menu's destinations, the clean fade of `top-level` (src/transitions.ts).
 * The new state is drawn after `update` (which may return a promise: the drawing waits for it) ran; `update` runs at once, with no transition, in a browser that has none, and
 * the result is then null. With reduced motion the CSS fades instead of sliding (rule 3).
 */
export function transitionDocument(type: TransitionType, update: () => void | Promise<void>): ViewTransition | null {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
    void update();
    return null;
  }
  return document.startViewTransition({ update, types: [type] });
}

/**
 * Whether the page part given is somewhere a visitor can see it, so that moving an image to or from it makes sense: it is drawn (it is not in a `hidden` item and has a size), lies
 * in the window, and in a row that scrolls sideways (the Carousel's) lies whole inside what the row shows. The same rule the cross-document move uses for a card
 * (`shown` in transitionTypeScript, below); the name of an element the row has cut off or scrolled away would move an image from where nobody sees it.
 */
export function heroShown(element: HTMLElement | null | undefined): element is HTMLElement {
  if (!element || !element.isConnected || element.closest('[hidden]')) return false;
  const box = element.getBoundingClientRect();
  if (box.width <= 0 || box.height <= 0) return false;
  if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return false;
  for (let row = element.parentElement; row; row = row.parentElement) {
    const overflow = getComputedStyle(row).overflowX;
    if ((overflow !== 'auto' && overflow !== 'scroll') || row.scrollWidth <= row.clientWidth) continue;
    const edge = row.getBoundingClientRect();
    if (box.left < edge.left - 1 || box.right > edge.right + 1) return false;
  }
  return true;
}

/** The corner radius an element shows: its own, or the nearest ancestor's that cuts it (overflow not visible); `0px` where nothing rounds it. */
function shownRadius(element: HTMLElement | null | undefined): string {
  for (let el = element; el; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (style.borderRadius !== '0px' && (el === element || style.overflowX !== 'visible')) return style.borderRadius;
  }
  return '0px';
}

/**
 * A container transform inside one page (M3, Transition patterns: "seamlessly transform an element to show more detail", "an important element, like a hero image"):
 * the Lightbox opens from the item the visitor tapped and closes into the item it shows. `from` is the element that is there now (the tapped item's image), `to` gives
 * the one that is there once `update` has run (the Lightbox's image), and `update` makes the change. They share the name `mo-hero` one at a time (one name is on one element at
 * a time), so the browser grows the one into the other as one group on the slow spatial spring (theme/styles/transitions.css: the same rules as a card's move between two pages).
 * Where `from` is not shown (heroShown: off screen, cut off by its row, gone) or `to` is not after the change, or with reduced motion, nothing is named and the move is
 * the plain fade, never a broken state. The names are taken off when the transition has ended, however it ended. `update` runs at once in a browser without view transitions.
 */
export function transitionHero(
  from: HTMLElement | null | undefined,
  to: () => HTMLElement | null | undefined,
  update: () => void | Promise<void>,
): void {
  let named: HTMLElement | null = null;
  const name = (element: HTMLElement | null) => {
    if (named) named.style.viewTransitionName = '';
    named = element;
    if (element) element.style.viewTransitionName = HERO_NAME;
  };
  const moves = !transitionsReduced() && heroShown(from);
  const radiusFrom = moves ? shownRadius(from) : '0px';
  let radiusTo = '0px';
  if (moves) name(from!);
  const transition = transitionDocument('container-transform-in-page', async () => {
    name(null);
    await update();
    const target = to();
    if (moves && heroShown(target)) {
      name(target);
      radiusTo = shownRadius(target);
    }
  });
  // The group's corners morph from the item's to the Lightbox's (M3, Container transform: the container's shape changes with its size); the browser moves only its size and place.
  // The morph belongs to this transition: it is cancelled when the transition has ended or was skipped (`fill: 'both'` would keep it on the document, and a later transition would
  // see a `(mo-hero)` group it does not have), and the lookup takes only the browser's own group animation (a CSS animation), never a morph.
  let morph: Animation | null = null;
  let ended = false;
  if (transition)
    void transition.ready.then(
      () => {
        if (ended) return;
        const group = document
          .getAnimations()
          .find(
            (a) => a instanceof CSSAnimation && (a.effect as KeyframeEffect | null)?.pseudoElement === '::view-transition-group(mo-hero)',
          );
        const timing = group?.effect?.getTiming();
        if (!timing) return;
        morph = document.documentElement.animate(
          { borderRadius: [radiusFrom, radiusTo] },
          { duration: timing.duration, easing: timing.easing, fill: 'both', pseudoElement: '::view-transition-group(mo-hero)' },
        );
      },
      () => {},
    );
  const end = () => {
    ended = true;
    morph?.cancel();
    morph = null;
    name(null);
  };
  if (transition) void transition.finished.then(end, end);
  else name(null);
}

/**
 * The script that gives every move between two pages of the site its type, the one rule of the site's transitions (theme/styles/transitions.css reads the type):
 * - a card whose link goes to a page that shows the card's image first is `container-transform`, in both directions (below); no `forward` or `backward`;
 * - between two destinations of the header (the front page, the logo, and each item of the main menu) the type is `top-level`, whatever the depth;
 * - else browser Back (a traversal to an earlier entry of the history) is `backward`;
 * - else a path with more segments than the one it comes from is `forward`, and one with fewer is `backward` (M3, Forward and backward: "navigating between
 *   screens at consecutive levels of hierarchy");
 * - any other move (the same depth, the same page, an address of another origin, a first visit) has no type and fades.
 *
 * **How a card and its page match** (docs/superpowers/plans/2026-12-01-page-transitions.md, *Container transform*): the card's image and the page's first image are
 * the same image when they have the same address (`src`: the address of the image in the Library, with no format and crop), and the card is the one of the move when
 * its link goes to the page. The old page names the one card image (`view-transition-name: mo-hero`) and keeps a note in the session's storage: the image's address,
 * the list's path, the page's path and the card's place among the list's cards. The new page names its first image (`#mo-hero`), or the card of the note when it is
 * the list again, only when the note says the move is that one and the addresses are the same. One name is on one element at a time, so no two cards, and no name
 * of a path or an address, can clash. A note that does not fit the move is deleted. Nothing is named, and the move is `forward` or `backward`, when the page does
 * not show the same image first, when the card is hidden (the posts block that shows a few at random hides the rest) or cut off or scrolled away in its row (the Carousel's), with reduced motion (the container's shape moving is a decorative effect, M3, Applying transitions: "Disable decorative effects
 * like parallax or shape morphing") and where the session's storage is not there.
 *
 * Written into the <head> by Base.astro: the new page's `pagereveal` comes before its first paint, so a module script, which runs after the page is read,
 * would be late. A path is its `pathname` with no trailing slash; its depth is its number of segments.
 * @param hrefs The main menu's items' addresses.
 */
export function transitionTypeScript(hrefs: string[]): string {
  return `(function (hrefs) {
  var HERO = ${JSON.stringify(HERO_NAME)};
  var pathOf = function (url) {
    var u = new URL(url, location.origin);
    return u.origin === location.origin ? u.pathname.replace(/\\/+$/, '') || '/' : '';
  };
  var depthOf = function (path) {
    return path.split('/').filter(Boolean).length;
  };
  var destinations = ['/'].concat(hrefs).map(pathOf).filter(Boolean);
  var reduced = function () {
    return matchMedia(${JSON.stringify(REDUCED_MOTION_QUERY)}).matches;
  };
  var read = function () {
    try {
      return JSON.parse(sessionStorage.getItem(${JSON.stringify(HERO_KEY)}));
    } catch (e) {
      return null;
    }
  };
  var write = function (note) {
    try {
      if (note) sessionStorage.setItem(${JSON.stringify(HERO_KEY)}, JSON.stringify(note));
      else sessionStorage.removeItem(${JSON.stringify(HERO_KEY)});
    } catch (e) {}
  };
  var named = null;
  var name = function (element) {
    if (named) named.style.viewTransitionName = '';
    named = element;
    if (element) element.style.viewTransitionName = HERO;
  };
  var cards = function () {
    return Array.prototype.slice.call(document.querySelectorAll('img[data-mo-hero]'));
  };
  var hero = function () {
    return document.getElementById(${JSON.stringify(HERO_ID)});
  };
  // A card is shown when it is not in a hidden item and, in a row that scrolls sideways (the Carousel's), lies whole inside what the row shows: the name of a card the row has cut off or scrolled away
  // would move an image from where the visitor cannot see it.
  var shown = function (image) {
    if (image.closest('[hidden]')) return false;
    var link = image.closest('a') || image;
    var box = link.getBoundingClientRect();
    for (var row = link.parentElement; row; row = row.parentElement) {
      var overflow = getComputedStyle(row).overflowX;
      if ((overflow !== 'auto' && overflow !== 'scroll') || row.scrollWidth <= row.clientWidth) continue;
      var edge = row.getBoundingClientRect();
      if (box.left < edge.left - 1 || box.right > edge.right + 1) return false;
    }
    return true;
  };
  var cardLink = function (image) {
    var link = image.closest('a');
    return link ? pathOf(link.href) : '';
  };
  var clicked = null;
  addEventListener(
    'click',
    function (event) {
      clicked = event.target && event.target.closest ? event.target.closest('a') : null;
    },
    true,
  );
  addEventListener('pageswap', function (event) {
    name(null);
    var activation = event.activation;
    if (!event.viewTransition || !activation || reduced()) return;
    var here = pathOf(location.href);
    var to = pathOf(activation.entry.url);
    if (!here || !to || here === to) return;
    var note = read();
    var image = hero();
    if (note && image && note.page === here && note.list === to && image.getAttribute('src') === note.src) return name(image);
    var all = cards();
    var own = all.filter(function (card) {
      return cardLink(card) === to && shown(card);
    });
    var card = own.find(function (c) {
      return c.closest('a') === clicked;
    });
    // The card clicked is the one that moves; where it is not shown (cut off by its row) none does, whatever other card goes to the same page. A move with no click (a keyboard or script) takes the first shown.
    if (!card && !all.some(function (c) { return clicked && c.closest('a') === clicked; })) card = own[0];
    // A move that names nothing deletes the note too: one left by a finished move and Back would still match this move's pages and name the page's image.
    if (!card) return write(null);
    write({ src: card.getAttribute('src'), list: here, page: to, n: all.indexOf(card) });
    name(card);
  });
  // The image of this page the note says moved, when this page is the one the note says the move goes to.
  var heroOf = function (from, to) {
    var note = read();
    if (!note || reduced()) return null;
    var image = null;
    if (note.page === to && note.list === from) image = hero();
    else if (note.list === to && note.page === from) {
      image = cards()[note.n] || null;
      if (image && (cardLink(image) !== note.page || !shown(image))) image = null;
    }
    if (image && image.getAttribute('src') === note.src) return image;
    write(null);
    return null;
  };
  addEventListener('pagereveal', function (event) {
    name(null);
    var activation = navigation.activation;
    var from = activation && activation.from;
    if (!event.viewTransition || !from) return;
    var a = pathOf(from.url);
    var b = pathOf(activation.entry.url);
    if (!a || !b || a === b) return;
    var image = heroOf(a, b);
    var type = null;
    if (image) {
      name(image);
      type = 'container-transform';
    } else if (destinations.includes(a) && destinations.includes(b)) type = 'top-level';
    else if (activation.navigationType === 'traverse' && activation.entry.index < from.index) type = 'backward';
    else if (depthOf(b) > depthOf(a)) type = 'forward';
    else if (depthOf(b) < depthOf(a)) type = 'backward';
    if (type) event.viewTransition.types.add(type);
  });
})(${JSON.stringify(hrefs).replace(/</g, '\\u003c')});`;
}
