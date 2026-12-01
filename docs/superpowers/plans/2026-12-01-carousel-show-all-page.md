# The carousel's Show all page (plan)

Owner, 1 Dec 2026 (relayed by PM 0.19.8): the arrow next to a carousel's header, "Tapping this should open a gallery in full screen", and
"Can you make it a sliding page transition?". Written by the Architect for the carousel dev, after its current work (the padding rule, a tap
opens the Lightbox for images and videos, the larger-screens plan). Version: **0.19.8**. It changes 0.19.8's own Carousel, and 0.19.10
is token and class names only.
It is one case of all the page transitions (owner, 1 Dec 2026: "I want a plan for all page transitions"): `plans/2026-12-01-page-transitions.md`.

## What Material 3 prints (read with Playwright, 1 Dec 2026)

- Carousel, Accessibility: "Material recommends adding a Show all button below the carousel, which opens a dedicated vertically-scrolling
  page of all carousel items." "If the carousel has a header, you can use an arrow icon button instead. Place the arrow icon directly next
  to the header or in the same row." "Make sure the header is also displayed on the page of all carousel items." The requirement "doesn't
  apply to full-screen carousels".
- Transition patterns: *Forward and backward* "is used for navigating between screens at consecutive levels of hierarchy … A horizontal
  sliding motion indicates moving forward or backward between screens" (Android fades as screens slide, iOS uses parallax). *Lateral*
  "does not use a fade or parallax effect … used when swiping through a photo album … used with a Carousel component". Note on the page:
  "M3 transitions use the legacy easing and duration system. They'll eventually be updated to use the motion physics system."

## The decision

1. **The arrow and `Show all` do the same thing.** Both open the page (owner's ask covers the arrow; M3 gives the arrow "instead" of
   `Show all`, so a carousel without a header gets the same page from `Show all`).
2. **Decided: A, M3's Show all page** (owner, 1 Dec 2026: "We follow md3"). A full-screen page that scrolls vertically and shows every item, with the header as its title.
   A tap on an image or video opens the Lightbox (the dev's current work) at that item. Why: it is what M3 prints, and it is the
   accessible way to see all items without horizontal scrolling. B (the Lightbox opened on the first item) still shows one item at a
   time sideways, so it does not meet that requirement.
   - Not chosen, **B**: the arrow and `Show all` would have opened the Lightbox at the first item, with no page.
3. **The page.** The theme's `Dialog` as a page at every width (its page kind, which must be added first: *Tokens and components*, *Missing*): a small app bar with a
   back arrow (`Back`) and the carousel's header as its title (`Show all` when it has none). Below it are the items in the theme's grid
   (`.mo-staggered-grid`, the Image grid's look for media). A Cards carousel (Cards, *Display: Carousel*) shows its cards in the same grid,
   and a tap does what a tap on the card does. No new component: if the full-screen Dialog or the app bar lacks something, the dev
   stops and tells the PM (skill `developer`).
4. **Motion.** Opening and closing is *Forward and backward*: the page slides in from the inline end, with the fade M3 prints for
   Android, and Back slides it out the same way. Moving between items in the Lightbox is *Lateral*: a slide with no fade. Both use the
   owner's springs (`var(--motion-spatial-…)`, `var(--motion-effects)`), never a duration or curve of our own. M3's transition page
   still gives easing and duration, so the spring stands in for it.
   **Reduced motion** (`prefers-reduced-motion: reduce`): no slide, and the page and the Lightbox appear at once.
5. **Focus and keys.** On open, focus goes to the back arrow. `Escape` and the back arrow close the page, and focus returns to the arrow
   or `Show all` that opened it. Closing the Lightbox returns focus to the item tapped on the page.
6. **The phone's Back button closes the page.** It is a page, not the Lightbox (the owner said no phone Back for the Lightbox, and that
   stands): opening it adds one history entry (`history.pushState`, the address unchanged), and Back, `popstate`, closes it. Closing it by
   the arrow or `Escape` goes `history.back()` so no entry is left.
7. **What goes.** The in-place Show all goes: the row no longer expands. Removed: `aria-expanded`, `data-fewer`, the "Show fewer" texts
   (`showFewer`, en-US and da-DK, *Vis færre*), #1333's guard for a swipe and a resize while expanded, and its CSS. Kept: `showAll`
   (*Vis alle*) and `showAllOf(header)` as the buttons' names. The buttons get `aria-haspopup="dialog"`. A `Back` text comes from the
   existing editor or site texts if one exists; otherwise it is added in both languages (skill `site-editor-writing` for the site's
   texts rule).
8. **The editor.** The preview draws the arrow and `Show all` as on the site and opens the page in the preview the same way the
   dev's Lightbox work opens the Lightbox there. Nothing new to edit: the header is typed in place as today.

## Tokens and components

Owner, 1 Dec 2026: "Make sure to use correct mo tokens and components." No fixed value, no new component where one exists.
`check:color-roles`, `check:editor-colors`, `check:mo-names` and `check:css-tokens` apply.

| Part | Component (`theme/ui`, through `src/ui.tsx` in the editor) | Tokens |
| :--- | :--- | :--- |
| The arrow next to the header | `IconButton` (standard) with `Icon` `arrow_forward` (mirrored for right to left) | the icon button's own `--mo-comp-icon-button-*` |
| `Show all` under the row | `Button` `kind="text"` | the button's own `--mo-comp-button-*` |
| The page's surface | `Dialog` `kind="full-screen"`. **Missing, see below.** | `--mo-comp-full-screen-dialog-container-color`, `-container-shape`, `-container-elevation`; scrim `--mo-sys-color-scrim` |
| The page's bar: back arrow and title | `TopAppBar` `kind="small"`, `leading` an `IconButton` with `Icon` `arrow_back`, title = the header or `Show all` | `--mo-comp-full-screen-dialog-header-*` (container colour, height, headline size, line height, weight, tracking, colour, icon colour, `on-scroll-container-color` and `-elevation` when the grid scrolls under it) |
| The items | the theme's grid `.mo-staggered-grid`; media as the Image grid draws it (`CardMedia`), cards as `Card` in the block's variant | `--mo-comp-grid-columns`, `--mo-comp-grid-gap`, `--mo-sys-grid-gutter`, `--mo-sys-grid-margin`; corners `--mo-sys-shape-corner-*` as the card variant has them |
| Tap an item | `Lightbox` (`theme/ui/Lightbox.tsx`, `lightboxControl.ts`) | `--mo-comp-lightbox-surface`, `--mo-comp-lightbox-ink` |
| Hover, focus, pressed on items and buttons | the components' own state layers | `--mo-sys-state-{hover,focus,pressed}-state-layer-*`, focus ring `--mo-sys-state-focus-indicator-*` |
| Colours inside | the on-colours of the surface | `--mo-sys-color-surface`, `--mo-sys-color-on-surface`, `--mo-sys-color-on-surface-variant` |
| Open, close, Lateral | the shared transitions (`plans/2026-12-01-page-transitions.md`, rule 1) | `--mo-sys-motion-spring-default-spatial` and its `-duration` (slide), `--mo-sys-motion-spring-default-effects` and its `-duration` (fade) |
| Spacing | none of its own: the grid's and the bar's tokens | `--mo-ref-space-*` only where a token above does not cover it |

**Missing, to add to the theme first (owner's yes, skill `developer`):** `Dialog`'s full-screen kind is full-screen only below 600 dp.
From 600 dp it becomes the basic dialog, because M3 says full-screen dialogs "are for compact breakpoints only". M3's Show all is "a
dedicated vertically-scrolling page", not a dialog, so it needs a page at every width. Proposal: a `kind="page"` on the theme's `Dialog`.
It is the same modal `<dialog>`, its focus and `Escape`, and the full-screen header with a back arrow, at every width. It is shown in the
component gallery, and it is the editor's B2 page on the site. Until the owner says yes, the page is built at the compact width only.

## Checks

- `theme/blocks/carousel/script.ts` tests: open by the arrow and by `Show all`, close by the back arrow, `Escape` and `popstate`; focus
  returns; no history entry is left; reduced motion skips the slide.
- `check:screens`: the page open on a phone and a computer, with and without a header, and the Lightbox opened from it. Add the units to
  the carousel's area file (skill `checks`).
- The demo's `/blocks/carousel/` (and the Cards carousel's page) show both kinds of carousel. Before and after screenshots in the pull
  request.
- Release note in English and Danish (skill `release-notes`), with a patch changeset into `feature/0.19.8`.
