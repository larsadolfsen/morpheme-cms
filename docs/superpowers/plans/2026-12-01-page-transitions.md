# Page transitions, site and editor (plan)

Owner, 1 Dec 2026: "I want a plan for all page transitions. Not just this" (after the carousel's Show all page,
`plans/2026-12-01-carousel-show-all-page.md`, which becomes one case of this plan). Written by the Architect. No code here.

**Version: 0.19.9, all batches** (owner, 1 Dec 2026: "But not transitions", then "No transitions go into 0.19.9. 0.19.10 is only conversions"). 0.19.8 has none: its Show all page opens and closes at once, and batch 2 gives it its
slide. PM 0.19.9 hands it out.

## What we follow

- **Material 3, Transition patterns** (`/styles/motion/transitions/transition-patterns`, read with Playwright 1 Dec 2026). It prints six
  patterns:
  - *Container transform* "is used to seamlessly transform an element to show more detail, like a Card expanding into a details page".
    It is "commonly used with: Cards, lists, image galleries".
  - *Forward and backward* "is used for navigating between screens at consecutive levels of hierarchy … A horizontal sliding motion".
    Android fades as screens slide.
  - *Lateral* "does not use a fade or parallax effect … used when swiping through a photo album … used with a Carousel component", and
    with Tabs.
  - *Top level* is for top-level destinations.
  - *Enter and exit* is for components that come in from an edge or appear in place.
  - *Skeleton loaders*.

  The page says: "M3 transitions use the legacy easing and duration system. They'll eventually be updated to use the motion physics system."
- **The owner's motion rule.** Only springs: the scheme's `--mo-sys-motion-spring-{fast,default,slow}-{spatial,effects}` (`lib/motion.ts`).
  Never a duration or a curve of our own. The spring stands in for M3's easing and duration, as M3 itself says it will. The *calm* scheme
  moves without overshoot.
- **Modern Web Guidance** (priority 1). The site uses `cross-document-transitions`, `directional-navigation-transitions` and
  `consistent-cross-document-transitions`. The editor uses `same-document-transitions`, `scoped-component-transitions` and `motion`.
  - Transitions are View Transitions. They animate `transform` and `opacity` only.
  - `prefers-reduced-motion: reduce` gets no slide, only the effects fade or nothing.
  - A browser without View Transitions changes at once.

## One table: every place a person moves, and its pattern

| Where | Move | Pattern | How |
| :--- | :--- | :--- | :--- |
| Site | A page in the header menu to another (top level) | Top level | Today's cross-fade (`site-page.css`, `@view-transition`), on the effects spring instead of `--mo-sys-ease`. It keeps the content colours' soft change. |
| Site | Deeper: a list or card to its page, blog to post, page to sub-page | Forward and backward | Cross-document View Transition with types `forward`/`backward`, set in `pagereveal` from the Navigation API: a link to a deeper path (more segments) is `forward`; browser Back (`traverse` to an earlier entry) or a shallower path is `backward`. The new page slides in from the inline end with a fade; back reverses it. |
| Site | A card or image to the page it opens, when that page shows the same image first | Container transform | The same `view-transition-name` on the card's image and the page's first image. Later step (needs the two to match); falls back to Forward. |
| Site | The carousel's Show all page (a page, not a dialog, with no address: owner, 1 Dec 2026; Back closes it through a history entry with no address change, as for the Lightbox), and the Lightbox's open and close | Forward and backward | Same-document `startViewTransition` with types. Show all plan: `plans/2026-12-01-carousel-show-all-page.md`. |
| Site | Next or previous inside the Lightbox, a carousel's items, tabs | Lateral | Slide, no fade. The carousel already scrolls; the Lightbox and tabs slide. |
| Site | Menu drawer, sheets, dialogs, menus, snackbars, cookie banner | Enter and exit | The theme's own components (`theme/ui`), each as M3 prints its motion. No View Transition. |
| Site | Images below the fold | (none) | The blurred preview of 0.19.8 (#1322) already. |
| Editor | Main menu destinations (rail and drawer: Pages, Posts, Style, Settings …) | Top level | Same-document View Transition, a fade on the effects spring. |
| Editor | A list to an item (page list to the page editor, Settings to a settings page) and back | Forward and backward | `startViewTransition` with types from the route's depth (the editor's hash routes). On a phone the B2 pages (back arrow) slide; from 600 dp a settings side sheet enters and exits instead (0.23.7). |
| Editor | Tabs on a screen (`tabs` on `Screen`) | Lateral | Slide in the tabs' direction. |
| Editor | Side sheets, bottom sheets, dialogs, menus, snackbars, FAB menu | Enter and exit | The theme's components, as on the site. |
| Editor | Lists that load (Pages, Posts, media) | Skeleton loaders | M3's skeleton while the first page of rows loads. Only where loading takes long enough to show; measured, not guessed. |

## Rules for every transition

1. **One place.** The site's transitions are in `theme/styles/transitions.css` and `theme/ui/transitions.ts` (direction, types). The
   editor's are in `src/transitions.ts`. A block or a screen never writes its own.
2. **Springs only.** `animation-timing-function` and `animation-duration` come from the scheme's spring variables. A spring CSS can't
   express goes through `motionSpring`.
3. **Reduced motion.** No slide or transform; the effects fade at most. The cross-document opt-in stays inside
   `@media (prefers-reduced-motion: no-preference)` as today.
4. **Nothing waits for a transition.** Focus moves at once, as each component's own rule says. Input is not blocked. A transition never
   delays the first paint (`consistent-cross-document-transitions`: no render-blocking beyond the critical CSS of 0.19.8).
5. **Direction follows the reading direction** (inline end is "forward"), so it is mirrored when the site's language is right to left.
6. **Themes.** Not now: every site slides. What a theme may change about transitions is decided with the new base theme (owner,
   1 Dec 2026: "We don't look at other themes right now. We will do it when we create the new base theme"); no `theme.json` key and no
   `THEME_API` raise in 0.19.8.

7. **Enter and exit, by M3's rules** (`/styles/motion/easing-and-duration/applying-easing-and-duration`, read 1 Dec 2026; gap 27 of
   `specs/2026-12-01-m3-gap-register.md`). M3 calls its easing types "no longer maintained" and says "Products should migrate" to
   springs, so we keep only its rules for choosing, mapped to the springs: what enters or stays uses the `default` spring (`slow` is not
   used for navigation, *Tokens and components*); what exits, is dismissed or collapses uses `fast` ("Transitions that exit, dismiss, or collapse an element use
   shorter durations"); a small area uses `fast`, a large one `default` ("Scaling duration with the size of a transition
   area gives a consistent sense of speed"). Every component that comes and goes (Dialog, Lightbox, sheets, menus, snackbar, drawer,
   FAB menu) gets an exit as well as an enter by this rule.

## Tokens and components

Owner, 1 Dec 2026: "Make sure to use correct mo tokens and components." No fixed value, no new component where one exists.
`check:color-roles`, `check:editor-colors`, `check:mo-names` and `check:css-tokens` apply.

- **Timing: the springs only.**
  - Slides (Forward and backward, Lateral): `--mo-sys-motion-spring-default-spatial` with `--mo-sys-motion-spring-default-spatial-duration`.
  - Fades (Top level, the fade in Forward): `--mo-sys-motion-spring-default-effects` with `-duration`.
  - Small parts use the `fast` springs and full pages the `default` ones. `slow` is not used for navigation.
- **What slides.** The page or screen (`::view-transition-old/new(root)`, or the named group of a page view). Its colours stay its own
  tokens (`--mo-sys-color-surface`, the page's content colours), and nothing gets a colour, shadow or shape for the transition.
- **Components that move by themselves keep their own motion and tokens.**
  - Enter and exit: `Dialog`, `SideSheet`, `BottomSheet`, `Menu`, `Snackbar`, the navigation drawer, `FabMenu`.
  - Lateral: `Lightbox`, `Carousel`, `Tabs`.
  - These are not wrapped in a View Transition.
- **Page bars.** `TopAppBar` (`small`, a back arrow `IconButton` with `Icon` `arrow_back`, mirrored for right to left) with its
  `--mo-comp-top-app-bar-*` tokens, also on a page view opened from a block (the Show all page: a page, not a dialog).
- **New shared code, not components.** The site's `theme/styles/transitions.css` and `theme/ui/transitions.ts`, and the editor's
  `src/transitions.ts`, and the site's page view (`theme/ui/pageView.ts`, the Show all page). These hold keyframes on `transform` and `opacity` only, and the direction types.
- **New in the theme, approved** (owner, 1 Dec 2026: "Yes to the skeleton loader too"):
  - **A skeleton loader** (`theme/ui/SkeletonLoader.tsx`, used through `src/ui.tsx`) with its own `--mo-comp-skeleton-*` tokens. The theme
    had none, and `ProgressIndicator` is not one.
  - M3 has no component page for it, only the *Skeleton loaders* pattern on the transition patterns page. The dev reads that section
    with Playwright and quotes it in the pull request.
  - Its colours are surface roles (`--mo-sys-color-surface-container-*`). Any shimmer moves on the effects spring, and reduced motion gets
    no shimmer.
  - It goes into the component gallery (`#developer/parts/ui`) and is recorded on the pull request's **Components** line as new in the
    theme with the owner's approval.
  - Batch 5 uses it.

## Order (batches)

1. **Site, Forward and backward plus Top level** (the table's first two rows), with the spring timing for today's fade.
2. **Site, same-document**: the carousel's Show all page (built in 0.19.8 without a slide) and the Lightbox's open and close, plus
   Lateral in the Lightbox.
3. **Editor, Top level and Forward and backward**, with Lateral for tabs.
4. **Container transform** on the site (card or image to its page).
5. **Skeleton loaders** in the editor, where measured loading shows one.

## Checks

- Unit tests of the direction rule (a deeper path is forward; Back and a shallower path are backward).
- A browser test that each type is set, and that reduced motion has no transform.
- `check:screens` units for the editor's screens after a move, so no screen is caught mid-slide.
- The demo shows it. The owner sees it on the demo and on staging; a Preview can't show the editor.
- Release notes in English and Danish.
