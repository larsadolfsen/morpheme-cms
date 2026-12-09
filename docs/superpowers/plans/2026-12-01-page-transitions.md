# Page transitions, site and editor (plan)

Owner, 1 Dec 2026: "I want a plan for all page transitions. Not just this" (after the carousel's Show all page,
`plans/2026-12-01-carousel-show-all-page.md`, which becomes one case of this plan). Written by the Architect. No code here.

**Version: 0.19.9, all batches** (owner, 1 Dec 2026: "But not transitions", then "No transitions go into 0.19.9. 0.19.10 is only conversions"). 0.19.8 has none: its Show all page opens and closes at once, and batch 8 gives it its
slide. Each batch's own PM hands its part out (*Order*).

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
- **Material 3, Applying transitions** (`/styles/motion/transitions/applying-transitions`, read with Playwright 1 Dec 2026), the rules for
  every transition:
  - Reduced motion: "Use subtle fades instead of intense sliding or scaling animations"; "Disable decorative effects like parallax or shape
    morphing".
  - "Use skeleton loaders with a subtle pulsing animation"; "No jarring jump cuts".
  - "Unified direction": elements "are grouped and move along a primary axis".
  - "Clean fades": "Fully fade out content before fading new content in"; "If a cross fade needs to occur, keep it quick and hide it during
    the fastest part of the transition"; "Don't fade a bottom sheet as it enters and exits"; a Dialog's fade "should use a short duration".
  - "Simple style": "Common transitions should not use overt style effects like bouncy springs".
  - "Use a container transform transition for hero moments rather than a forward and backward transition"; "Don't use forward and backward
    transitions on hero moments like opening a photo memory".
  - Top level: "a quick fade"; "The exiting screen quickly fades out and then the entering screen fades in" (Transition patterns).
- **Material 3, How it works** (`/styles/motion/overview/how-it-works`, read 1 Dec 2026), the speeds: "Most motion should use the default
  speed, while smaller elements may use fast and larger elements may use slow". Fast: "Small components, such as switches and buttons".
  Default: "Animations that partially cover the screen, such as bottom sheet and expanded navigation rail". Slow: "Full-screen animations",
  "Full-screen content refresh". The expressive scheme "overshoots the final values to add bounce"; standard "eases into the final values".
  Level 3: "on certain elements swap it for another scheme, like standard".
- **The owner's motion rule.** Only springs: the scheme's `--mo-sys-motion-spring-{fast,default,slow}-{spatial,effects}` (`lib/motion.ts`).
  Never a duration or a curve of our own. The spring stands in for M3's easing and duration, as M3 itself says it will. The *calm* scheme
  moves without overshoot.
- **Modern Web Guidance** (priority 1). The site uses `cross-document-transitions`, `directional-navigation-transitions` and
  `consistent-cross-document-transitions`. The editor uses `same-document-transitions` and `motion`. A move inside a
  component (the Lightbox's and the tabs' Lateral) is a `transform` of its track or panels, never a document view transition
  (`scoped-component-transitions`: a document one "blocks pointer events on the rest of the page"; its scoped form is in Chrome and
  Edge only, and M3's Lateral shows in every browser; Architect, 9 Dec 2026, 0.19.9 plan batch 15 A7 and C9).
  - Transitions are View Transitions. They animate `transform` and `opacity` only.
  - `prefers-reduced-motion: reduce` gets no slide and no scale, only a short fade (the `motion` guide: "dampen or disable spatial
    movement"; `directional-navigation-transitions`: "disabling or simplifying animations"), as M3 asks.
  - A browser without View Transitions changes at once.

## One table: every place a person moves, and its pattern

| Where | Move | Pattern | How |
| :--- | :--- | :--- | :--- |
| Site | A page in the header menu to another (top level) | Top level | Today's cross-fade (`site-page.css`, `@view-transition`) becomes M3's clean fade: the old page fades out on the fast effects spring, then the new one fades in on the default effects spring (its delay is the fast spring's `-duration` variable). It keeps the content colours' soft change. |
| Site | Deeper: a list or card to its page, blog to post, page to sub-page | Forward and backward | Cross-document View Transition with types `forward`/`backward`, set in `pagereveal` from the Navigation API: a link to a deeper path (more segments) is `forward`; browser Back (`traverse` to an earlier entry) or a shallower path is `backward`. The new page slides in from the inline end and the old one out, grouped, on one slow spatial spring; the fade is quick (fast effects spring) at the start, the fastest part of the slide. Back reverses it. |
| Site | A card or image to the page it opens, when that page shows the same image first | Container transform | The same `view-transition-name` on the card's image and the page's first image. Later step (needs the two to match); Forward or Backward as before. |
| Site | The carousel's Show all page (a page, not a dialog, with no address: owner, 1 Dec 2026; Back closes it through a history entry with no address change, as for the Lightbox) | Forward and backward | Same-document `startViewTransition` with types (owner, 1 Dec 2026: "Can you make it a sliding page transition?"). Show all plan: `plans/2026-12-01-carousel-show-all-page.md`. |
| Site | The Lightbox's open and close (an image to full screen, M3's hero moment) | Container transform | Same-document `startViewTransition`: the tapped image and the Lightbox's image share a `view-transition-name`, so the image grows to full screen and shrinks back to its place. Not Forward and backward (M3: "Don't use forward and backward transitions on hero moments like opening a photo memory"). Its type is `container-transform-in-page`, set only by `transitionHero`; the root's fade and slide rules exclude it, so the page behind the Lightbox stays still. The cross-document card-to-page move keeps `container-transform` (Architect, 9 Dec 2026; guides `same-document-transitions` and `directional-navigation-transitions`; `scoped-component-transitions` is for isolated component updates and is Chrome-only). |
| Site | Next or previous inside the Lightbox, a carousel's items, tabs | Lateral | Slide, no fade. The carousel already scrolls; the Lightbox's track and the tabs' panels slide by a `transform` (0.19.9 plan, batch 15 A7 and C9). |
| Site | Menu drawer, sheets, dialogs, menus, snackbars, cookie banner | Enter and exit | The theme's own components (`theme/ui`), each as M3 prints its motion. No View Transition. |
| Site | Images below the fold | (none) | The blurred preview of 0.19.8 (#1322) already. |
| Editor | Main menu destinations (rail and drawer: Pages, Posts, Style, Settings …) | Top level | Same-document View Transition, the clean fade of the site's Top level (out, then in). |
| Editor | A list to an item (page list to the page editor, Settings to a settings page) and back | Forward and backward | `startViewTransition` with types from the route's depth (the editor's hash routes). On a phone the B2 pages (back arrow) slide; from 600 dp a settings side sheet enters and exits instead (0.23.7). |
| Editor | Tabs on a screen (`tabs` on `Screen`) | Lateral | Slide in the tabs' direction. |
| Editor | Side sheets, bottom sheets, dialogs, menus, snackbars, FAB menu | Enter and exit | The theme's components, as on the site. |
| Editor | Lists that load (Pages, Posts, media) | Skeleton loaders | M3's skeleton while the first page of rows loads: "a subtle pulsing animation … starts at the top left of the screen and moves down to the bottom right"; "Once content is loaded, it quickly fades in on top of the skeleton loader". Only where loading takes long enough to show; measured, not guessed. |

## Rules for every transition

1. **One place.** The site's transitions are in `theme/styles/transitions.css` and `theme/ui/transitions.ts` (direction, types). The
   editor's are in `src/transitions.ts`. A block or a screen never writes its own.
2. **Springs only.** `animation-timing-function` and `animation-duration` come from the scheme's spring variables. A spring CSS can't
   express goes through `motionSpring`.
3. **Reduced motion.** A subtle fade instead: no slide, no scale and no container transform's growing shape (M3: "Use subtle fades";
   "Disable decorative effects like parallax or shape morphing"). The fade is the Top level's clean fade on the fast effects spring.
   `@view-transition` moves out of `@media (prefers-reduced-motion: no-preference)`, and the slides and the container transform are
   replaced by the fade inside `@media (prefers-reduced-motion: reduce)` (the `motion` guide's way to adjust, not remove). The skeleton
   loader's pulse is the one thing reduced motion turns off (opted in with `no-preference`); its content still fades in.
4. **Nothing waits for a transition.** Focus moves at once, as each component's own rule says. Keys work during a move and the next press after it; a mouse or touch press during a move is ignored by the browser (Chromium hit-tests the transition's own layers, not the page, for the whole move, with or without `pointer-events: none`; checked on a bare page, 5 Dec 2026). A transition never
   delays the first paint (`consistent-cross-document-transitions`: no render-blocking beyond the critical CSS of 0.19.8).
5. **Direction follows the reading direction** (inline end is "forward"), so it is mirrored when the site's language is right to left.
6. **Themes.** Not now: every site slides. What a theme may change about transitions is decided with the new base theme (owner,
   1 Dec 2026: "We don't look at other themes right now. We will do it when we create the new base theme"); no `theme.json` key and no
   `THEME_API` raise in 0.19.8.

7. **The speed follows the size** (How it works, *Speed*; `/styles/motion/easing-and-duration/applying-easing-and-duration`, read
   1 Dec 2026; gap 27 of `specs/2026-12-01-m3-gap-register.md`). M3 calls its easing types "no longer maintained" and says "Products
   should migrate" to springs, so we keep its rules for choosing, mapped to the springs:
   - A small component (menu, snackbar, FAB menu, tooltip, chip) uses `fast`; what covers part of the screen (a sheet, the drawer, a
     dialog, tabs' content) uses `default`; a full screen (a page, the Show all page, the Lightbox) uses `slow` ("Scaling duration with
     the size of a transition area gives a consistent sense of speed").
   - What exits, is dismissed or collapses goes one step faster: `slow` to `default`, `default` to `fast`, `fast` stays ("Transitions
     that exit, dismiss, or collapse an element use shorter durations").
   - Grouped moves are the exception: in Forward and backward and in Lateral the old and the new move together on one spring ("Unified
     direction").
   - Every component that comes and goes (Dialog, Lightbox, sheets, menus, snackbar, drawer, FAB menu) gets an exit as well as an enter by
     this rule. It expands and collapses along x or y, away from the edge it sits at, with no scale or z-axis (Transition patterns, *Enter
     and exit*). A Dialog's fade is the fast effects spring; a bottom sheet does not fade.

8. **No bounce in common transitions** (Applying transitions, *Simple style*). Forward and backward, Lateral and Top level take the
   standard scheme's springs on a site whose scheme is expressive (M3's level 3, a scheme swapped per element); the standard and
   calm schemes keep their own. The container transform, M3's hero moment, keeps the site's scheme (M3: expressive "should be used for most
   situations, particularly hero moments"), and so do the components' own enter and exit (M3: "All component motion is driven
   by two tokens: expressive fast spatial and expressive fast effects"). Still springs only: no curve or duration of our own.

## Tokens and components

Owner, 1 Dec 2026: "Make sure to use correct mo tokens and components." No fixed value, no new component where one exists.
`check:color-roles`, `check:editor-colors`, `check:mo-names` and `check:css-tokens` apply.

- **Timing: the springs only.**
  - Full-screen slides (Forward and backward, Lateral in the Lightbox) and the container transform: `--mo-sys-motion-spring-slow-spatial`
    with `--mo-sys-motion-spring-slow-spatial-duration`; Lateral in tabs: `default`.
  - Fades: Top level out on `--mo-sys-motion-spring-fast-effects`, in on `--mo-sys-motion-spring-default-effects`; the quick fade in
    Forward and the reduced-motion fade on `fast` effects.
  - The speed of anything else follows rule 7, and the scheme rule 8: `transitions.css` sets the standard scheme's spring variables on
    the transition's pseudo-elements when the page's `data-motion-scheme` is expressive (from `motionCss`, never written by hand).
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
  - Its colours are surface roles (`--mo-sys-color-surface-container-*`). The pulse (M3: "subtle", from the top left to the bottom right,
    mirrored right to left) alternates on the slow effects spring and its `-duration`, repeated while loading; reduced motion has no pulse.
    The loaded content fades in over it on the fast effects spring.
  - It goes into the component gallery (`#developer/parts/ui`) and is recorded on the pull request's **Components** line as new in the
    theme with the owner's approval.
  - Batch 12 of `plans/2026-12-02-0-19-9.md` builds it.

## Order (batches)

The owner split 0.19.9 into thirteen batches of one area each, run one after another, each with its own PM (owner, 2 Dec 2026). This
plan's parts are batches 4 to 8 and 10 to 12 of `plans/2026-12-02-0-19-9.md`: components' enter and exit (4, 5), the site's Top level
and Forward and backward (6), its container transform (7), Show all and the Lightbox (8), the editor's Top level and Forward and
backward (10), its tabs (11) and the skeleton loader (12).

## Checks

- Unit tests of the direction rule (a deeper path is forward; Back and a shallower path are backward).
- A browser test that each type is set, that reduced motion fades with no transform, that the Top level's new page starts after the
  old has faded out, and that an expressive site's slides take the standard springs.
- `check:screens` units for the editor's screens after a move, so no screen is caught mid-slide.
- The demo shows it. The owner sees it on the demo and on staging; a Preview can't show the editor.
- Release notes in English and Danish.
