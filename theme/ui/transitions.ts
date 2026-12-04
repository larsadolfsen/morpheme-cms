// The names the site's page transitions share (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the site's transitions are
// theme/styles/transitions.css and this file; a block never writes its own). A cross-document view transition carries one of these types, so the CSS
// can tell a move forward (to a deeper page, towards the inline end) from a move backward (Back, a shallower page), as M3's Forward and backward asks.
// Which one a move is, is decided in the new page's <head> before its first paint (transitionTypeScript, below), with the reduced-motion question every transition asks the same way.

// `top-level` is a move between two destinations of the header (M3, Top level: "navigate between top-level destinations"), `forward` and `backward` one between
// consecutive levels of the site.
export const TRANSITION_TYPES = ['top-level', 'forward', 'backward'] as const;
export type TransitionType = (typeof TRANSITION_TYPES)[number];

/** The visitor's own setting (M3, Applying transitions: with reduced motion a transition uses "subtle fades instead of intense sliding or scaling"). */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Whether the visitor has asked for reduced motion: the page then fades instead of sliding (theme/styles/transitions.css). Without a browser, it has. */
export function transitionsReduced(): boolean {
  if (typeof matchMedia !== 'function') return true;
  return matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * The script that gives every move between two pages of the site its type, the one rule of the site's transitions (theme/styles/transitions.css reads the type):
 * - between two destinations of the header (the front page, the logo, and each item of the main menu) the type is `top-level`, whatever the depth;
 * - else browser Back (a traversal to an earlier entry of the history) is `backward`;
 * - else a path with more segments than the one it comes from is `forward`, and one with fewer is `backward` (M3, Forward and backward: "navigating between
 *   screens at consecutive levels of hierarchy");
 * - any other move (the same depth, the same page, an address of another origin, a first visit) has no type and fades.
 * Written into the <head> by Base.astro: the new page's `pagereveal` comes before its first paint, so a module script, which runs after the page is read,
 * would be late. A path is its `pathname` with no trailing slash; its depth is its number of segments.
 * @param hrefs The main menu's items' addresses.
 */
export function transitionTypeScript(hrefs: string[]): string {
  return `(function (hrefs) {
  var pathOf = function (url) {
    var u = new URL(url, location.origin);
    return u.origin === location.origin ? u.pathname.replace(/\\/+$/, '') || '/' : '';
  };
  var depthOf = function (path) {
    return path.split('/').filter(Boolean).length;
  };
  var destinations = ['/'].concat(hrefs).map(pathOf).filter(Boolean);
  addEventListener('pagereveal', function (event) {
    var activation = navigation.activation;
    var from = activation && activation.from;
    if (!event.viewTransition || !from) return;
    var a = pathOf(from.url);
    var b = pathOf(activation.entry.url);
    if (!a || !b || a === b) return;
    var type = null;
    if (destinations.includes(a) && destinations.includes(b)) type = 'top-level';
    else if (activation.navigationType === 'traverse' && activation.entry.index < from.index) type = 'backward';
    else if (depthOf(b) > depthOf(a)) type = 'forward';
    else if (depthOf(b) < depthOf(a)) type = 'backward';
    if (type) event.viewTransition.types.add(type);
  });
})(${JSON.stringify(hrefs).replace(/</g, '\\u003c')});`;
}
