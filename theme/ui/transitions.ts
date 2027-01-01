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

export const HERO_NAME = 'mo-hero';
export const HERO_ID = 'mo-hero';
export const HERO_KEY = 'mo-hero';

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function transitionsReduced(): boolean {
  if (typeof matchMedia !== 'function') return true;
  return matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function transitionDocument(type: TransitionType, update: () => void | Promise<void>): ViewTransition | null {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
    void update();
    return null;
  }
  const transition = document.startViewTransition({ update, types: [type] });
  transition.ready.catch(() => {});
  return transition;
}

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

function shownRadius(element: HTMLElement | null | undefined): string {
  for (let el = element; el; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (style.borderRadius !== '0px' && (el === element || style.overflowX !== 'visible')) return style.borderRadius;
  }
  return '0px';
}

export function transitionHero(
  from: HTMLElement | null | undefined,
  to: () => HTMLElement | null | undefined,
  update: () => void | Promise<void>,
): void {
  let named: HTMLElement | null = null;
  const name = (element: HTMLElement | null) => {
    if (named) named.style.viewTransitionName = '';
    named = element?.closest<HTMLElement>('.mo-image-frame') ?? element;
    if (named) named.style.viewTransitionName = HERO_NAME;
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

export const TRANSITION_TYPE_SCRIPT = `(function (hrefs) {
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
    named = element && (element.closest('.mo-image-frame') || element);
    if (named) named.style.viewTransitionName = HERO;
  };
  var cards = function () {
    return Array.prototype.slice.call(document.querySelectorAll('img[data-mo-hero]'));
  };
  var hero = function () {
    return document.getElementById(${JSON.stringify(HERO_ID)});
  };
  var cardOf = function (image) {
    return image.closest('a') || image.closest('.mo-elevated-card, .mo-filled-card, .mo-outlined-card, .mo-card--plain') || image;
  };
  var linkOf = function (image) {
    return image.closest('a') || cardOf(image).querySelector('a[href]');
  };
  // A card is shown when it is not in a hidden item and, in a row that scrolls sideways (the Carousel's), lies whole inside what the row shows: the name of a card the row has cut off or scrolled away
  // would move an image from where the visitor cannot see it.
  var shown = function (image) {
    if (image.closest('[hidden]')) return false;
    var card = cardOf(image);
    var box = card.getBoundingClientRect();
    for (var row = card.parentElement; row; row = row.parentElement) {
      var overflow = getComputedStyle(row).overflowX;
      if ((overflow !== 'auto' && overflow !== 'scroll') || row.scrollWidth <= row.clientWidth) continue;
      var edge = row.getBoundingClientRect();
      if (box.left < edge.left - 1 || box.right > edge.right + 1) return false;
    }
    return true;
  };
  var cardLink = function (image) {
    var link = linkOf(image);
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
      return linkOf(c) === clicked;
    });
    // The card clicked is the one that moves; where it is not shown (cut off by its row) none does, whatever other card goes to the same page. A move with no click (a keyboard or script) takes the first shown.
    if (!card && !all.some(function (c) { return clicked && linkOf(c) === clicked; })) card = own[0];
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
})(JSON.parse(document.currentScript.dataset.destinations));`;
