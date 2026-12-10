# Transitions

Each move between places on a site and in the editor: which M3 pattern it is, how it is built, what a theme provides.

## Overview

M3 has six transition patterns: container transform, forward and backward, lateral, top level, enter and exit, and skeleton loaders [M3: styles/motion/transitions/transition-patterns]. This CMS uses all six. Every move follows [Motion](motion.md) (springs only, reduced motion gives a fade).

## Specs

**One place for the code** (decision of 1 Dec 2026): site `theme/styles/transitions.css` and `theme/ui/transitions.ts`; editor `src/transitions.ts`; the Show all page `theme/ui/pageView.ts`.

| Move | M3 pattern | How it is built | Spring |
| :--- | :--- | :--- | :--- |
| Between two destinations of the header | Top level | Cross-document view transition (`@view-transition`), a clean fade, type `top-level`. | Out on `fast` effects, in on `default` effects. |
| Between consecutive levels of the site | Forward and backward | Cross-document view transition with the type `forward` or `backward`, set in `pagereveal` from the Navigation API. | `slow` spatial. |
| A card to the page it opens, and back | Container transform | Cross-document view transition, the card's image and the page's first image share `view-transition-name: mo-hero`, type `container-transform`. | `slow` spatial. |
| The Show all page | Container transform / forward and backward | Same-document `document.startViewTransition` with types (`openPageView`, `theme/ui/pageView.ts`). | By the type. |
| The Lightbox opens and closes | Container transform | Same-document view transition, type `container-transform-in-page`, set only by `transitionHero`. | The site's scheme. |
| Next and previous in the Lightbox, a carousel or tabs | Lateral | A `transform` of the track or the panels, never a document view transition [MWG: scoped-component-transitions]. | `default` spatial. |
| Dialog, side sheet, bottom sheet, menu, snackbar, drawer, FAB menu | Enter and exit | The theme's own component; no view transition. | `fast` for small parts, `default` for part-screen, `slow` for full screen; exits one step faster. |
| Editor, between top-level destinations | Top level | Same-document fade. | Effects springs. |
| Editor, into a deeper level and back | Forward and backward | `startViewTransition` with types from the route's depth (`moveScreen`, `src/transitions.ts`). | `slow` spatial. |
| Editor tabs | Lateral | A `transform` of the panels, no view transition (`moveTab`). | `default` spatial. |
| A list or card still loading | Skeleton loader | `theme/ui/SkeletonLoader.tsx`, tokens `--mo-comp-skeleton-*`, surface-container roles. Shown only after `--mo-comp-skeleton-delay` (200 ms, M3's lower bound for a loading state); the content fades in on the `fast` effects spring. | The pulse on `slow` effects. |

## Guidelines

1. **Which pattern.** Container transform for an element that becomes a view (card, list item, image, search, FAB, sheet); forward and backward between consecutive levels; lateral between peers; top level between destinations; enter and exit for a component that appears and leaves; skeleton loader while content loads [M3: styles/motion/transitions/transition-patterns].
2. **No bounce on a screen move.** Forward and backward, lateral and top level use the `standard` scheme's springs even on an `expressive` site. The container transform and a component's enter and exit keep the site's scheme (decision of 1 Dec 2026, rule 8).
3. **Reduced motion.** A visitor with reduced motion gets a subtle fade: no slide, no scale, no container transform growing a shape, no parallax, no shape morphing. `@view-transition` sits outside the `no-preference` query, so the fade is still shown. The skeleton's pulse is the one thing reduced motion turns off [M3: styles/motion/transitions/applying-transitions].
4. **Direction follows reading direction.** A horizontal move follows the reading direction of the page (decision of 1 Dec 2026, rule 5).
5. **Cross-document types.** The `pagereveal` script reads `window.navigation?.activation`; without it, no type is added. Temporary `view-transition-name`s are removed when `finished` settles, so a page restored from the back/forward cache carries none [MWG: cross-document-transitions, consistent-cross-document-transitions, directional-navigation-transitions] (decision of 9 Dec 2026, batch 15 B5).
6. **Same-document transitions** use `document.startViewTransition` with types and are used only where the whole page changes [MWG: same-document-transitions].
7. **The first paint waits for the first section, not for the transition.** Every layout holds back rendering with one `<link rel="expect" href="#…" blocking="render">` that points to an id the layout puts on the element ending the first section, with space reserved in CSS, so a page does not move while it loads [MWG: consistent-cross-document-transitions, performance] (decision of 9 Dec 2026, batch 13 item 11).
8. **Prefetch the next page.** Every layout has one `<script type="speculationrules">` that prefetches same-origin links at `moderate` eagerness, excluding `/editor/`, the Worker's own routes and links with `rel~=nofollow` [MWG: improve-next-page-load-performance] (decision of 9 Dec 2026, batch 15 B6).
9. **The drawer follows the finger.** The modal drawer uses scroll snap, so it moves with the finger and settles on its own [MWG: navigation-drawer] (decision of 9 Dec 2026, batch 15 D7). A carousel is built the same way [MWG: carousel].
10. **A theme provides nothing for transitions.** It changes only its motion scheme; the CMS owns `@view-transition`, the `::view-transition-*` rules and the names (`mo-hero`, `mo-lightbox__modal`). Its own enter-and-exit components (dialog, sheets, menu, snackbar, drawer) take the spring tokens (decision of 1 Dec 2026, rule 6).

## Accessibility

No rule until the base theme (CLAUDE.md). The reduced-motion fade (guideline 3) is M3's own and stays.

Checked: 9 Dec 2026 · M3: styles/motion/transitions/transition-patterns, styles/motion/transitions/applying-transitions, styles/motion/overview/how-it-works · MWG: cross-document-transitions, consistent-cross-document-transitions, directional-navigation-transitions, same-document-transitions, scoped-component-transitions, improve-next-page-load-performance, navigation-drawer, carousel, performance, motion · Every site: every site gets the same moves from the CMS and the theme only supplies components and its scheme; an app's blocks inherit them.
