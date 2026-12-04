// The names the site's page transitions share (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the site's transitions are
// theme/styles/transitions.css and this file; a block never writes its own). A cross-document view transition carries one of these types, so the CSS
// can tell a move forward (to a deeper page, towards the inline end) from a move backward (Back, a shallower page), as M3's Forward and backward asks.
// Which one a move is, is decided where the move starts; here are only the names and the reduced-motion question every transition asks the same way.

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
 * The script that gives a move between two destinations of the site's header the type `top-level` (theme/styles/transitions.css fades the old page out and
 * then the new one in for it). Written into the <head> by Base.astro: the new page's `pagereveal` comes before its first paint, so a module script, which runs
 * after the page is read, would be late. A destination is the front page (the logo) and each item of the main menu; an address with another origin is none.
 * @param hrefs The main menu's items' addresses.
 */
export function topLevelScript(hrefs: string[]): string {
  return `(function (hrefs) {
  var pathOf = function (url) {
    var u = new URL(url, location.origin);
    return u.origin === location.origin ? u.pathname.replace(/\\/+$/, '') || '/' : '';
  };
  var destinations = ['/'].concat(hrefs).map(pathOf).filter(Boolean);
  addEventListener('pagereveal', function (event) {
    var from = navigation.activation && navigation.activation.from;
    if (!event.viewTransition || !from) return;
    var a = pathOf(from.url);
    var b = pathOf(navigation.activation.entry.url);
    if (a !== b && destinations.includes(a) && destinations.includes(b)) event.viewTransition.types.add('top-level');
  });
})(${JSON.stringify(hrefs).replace(/</g, '\\u003c')});`;
}
