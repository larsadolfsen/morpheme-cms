// The names the site's page transitions share (docs/superpowers/plans/2026-12-01-page-transitions.md, rule 1: the site's transitions are
// theme/styles/transitions.css and this file; a block never writes its own). A cross-document view transition carries one of these types, so the CSS
// can tell a move forward (to a deeper page, towards the inline end) from a move backward (Back, a shallower page), as M3's Forward and backward asks.
// Which one a move is, is decided where the move starts; here are only the names and the reduced-motion question every transition asks the same way.

export const TRANSITION_TYPES = ['forward', 'backward'] as const;
export type TransitionType = (typeof TRANSITION_TYPES)[number];

/** The visitor's own setting (M3, Applying transitions: with reduced motion a transition uses "subtle fades instead of intense sliding or scaling"). */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Whether the visitor has asked for reduced motion: the page then fades instead of sliding (theme/styles/transitions.css). Without a browser, it has. */
export function transitionsReduced(): boolean {
  if (typeof matchMedia !== 'function') return true;
  return matchMedia(REDUCED_MOTION_QUERY).matches;
}
