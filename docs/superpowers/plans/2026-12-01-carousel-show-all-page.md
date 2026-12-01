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
3. **The page: a page, not a dialog** (owner, 1 Dec 2026: "This is not a dialog"; M3: "a dedicated vertically-scrolling page").
   It is a view of the page it is on, at every width, with **no address** (owner, 1 Dec 2026: "for seo reasons it shouldn't get a url"):
   no route, path, query or hash, nothing in the sitemap and no link to it in the HTML. It is not a `Dialog`, a sheet or a new kind of either.
   - On open, the page's own content (header, main, footer) is hidden and made `inert`. The Show all view takes the window: a
     `TopAppBar` `kind="small"` with a back arrow (`Back`) and the carousel's header as its title (`Show all` when it has none), and
     below it the items in the theme's grid (`.mo-staggered-grid`, the Image grid's look for media). A Cards carousel (Cards,
     *Display: Carousel*) shows its cards in the same grid, and a tap does what a tap on the card does.
   - **Whole text.** Each item's title, subhead and text show in full here, with no one-line clamp, so the page is the way to read
     what the carousel cuts off (M3, text truncation; `plans/2026-12-01-carousel-lightbox-m3-gaps.md`, 2).
   - **Back without an address** (owner, 1 Dec 2026: "Yes" to the Architect's recommendation). Opening it pushes one history entry
     with the address unchanged (`history.pushState({ moView: 'all' }, '')`), so the phone's and the browser's Back close it. A reload
     or a shared link shows the normal page, because there is nothing in the address to open it from. On load, a leftover `moView`
     state is cleared with `history.replaceState(null, '')`.
   - **No second copy in the HTML.** The view uses the carousel's own items, laid out as the grid, so the page doesn't grow by a second
     set of images, and search engines read the items once, in the carousel, as today.
   - No new component. The behaviour is shared code (`theme/ui/pageView.ts`: open, close, history, focus), not a component, and the
     carousel's `script.ts` calls it. If the `TopAppBar` or the grid lacks something, the dev stops and tells the PM (skill `developer`).
   - *Not chosen:* a page built at build time for each carousel (its own path, cross-document). It would add pages to the build, the
     sitemap and the editor's preview for the same items.
4. **Motion** (0.19.9; the rules are the transitions plan's). Opening and closing is *Forward and backward*: the page slides in from the
   inline end, with M3's quick fade, and Back slides it out the same way. Opening an item in the Lightbox is a *container transform* (the
   image grows to full screen; M3's hero moment), and moving between items in it is *Lateral*: a slide with no fade. All use the springs,
   never a duration or curve of our own. M3's transition page still gives easing and duration, so the spring stands in for it.
   **Reduced motion** (`prefers-reduced-motion: reduce`): a subtle fade, with no slide and no growing image.
   **Not in 0.19.8** (owner, 1 Dec 2026: "But not transitions", then "No transitions go into 0.19.9. 0.19.10 is only conversions"): in 0.19.8 the page opens and closes at once, with no transition and no `transitions.css` or
   `transitions.ts`. The slide above comes in 0.19.9 (`plans/2026-12-01-page-transitions.md`, batch 2).
5. **Focus and keys.** On open, focus goes to the page's title (the app bar's headline, `tabindex="-1"`), as a new page would start.
   The back arrow closes it, and so do the phone's and the browser's Back. Focus then returns to the arrow or `Show all` that opened
   it. `Escape` does nothing: it is a page, not a dialog. Closing the Lightbox returns focus to the item tapped on the page.
6. **Back, one level at a time** (owner, 1 Dec 2026: "Yes"). The back arrow goes `history.back()`, and Back (`popstate`) closes the
   view. **The Lightbox now does the same**, which replaces the owner's earlier "no phone Back for the Lightbox": opening it pushes one
   entry with no address change, and Back closes it. From an image opened on the Show all page, Back returns to the Show all page, and
   Back again to the carousel. Closing either one by its own button goes `history.back()`, so no entry is left behind.
7. **What goes.** The in-place Show all goes: the row no longer expands. Removed: `aria-expanded`, `data-fewer`, the "Show fewer" texts
   (`showFewer`, en-US and da-DK, *Vis færre*), #1333's guard for a swipe and a resize while expanded, and its CSS. Kept: `showAll`
   (*Vis alle*) and `showAllOf(header)` as the buttons' names. The arrow and `Show all` are buttons (`<button>`), not links, so there is nothing for a crawler to follow. A `Back` text comes from the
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
| The page | none: a view of the page (`theme/ui/pageView.ts`, shared code) | the page's own surface: `--mo-sys-color-surface` (the `body` background, `theme/styles/base.css`), text `--mo-sys-color-on-surface`, `--mo-sys-color-on-surface-variant` |
| The page's bar: back arrow and title | `TopAppBar` `kind="small"`, `leading` an `IconButton` with `Icon` `arrow_back` (mirrored for right to left), title = the header or `Show all` | `--mo-comp-top-app-bar-surface`, `-height`, `-padding`, `-gap`, `-headline-color`, `-small-headline-font-size`, `-headline-weight`, `-headline-letter-spacing`; scrolled under: `-stuck-surface`, `-stuck-shadow`, `-stuck-line` |
| The items | the theme's grid `.mo-staggered-grid`; media as the Image grid draws it (`CardMedia`), cards as `Card` in the block's variant | `--mo-comp-grid-columns`, `--mo-comp-grid-gap`, `--mo-sys-grid-gutter`, `--mo-sys-grid-margin`; corners `--mo-sys-shape-corner-*` as the card variant has them |
| Tap an item | `Lightbox` (`theme/ui/Lightbox.tsx`, `lightboxControl.ts`) | `--mo-comp-lightbox-surface`, `--mo-comp-lightbox-ink` |
| Hover, focus, pressed on items and buttons | the components' own state layers | `--mo-sys-state-{hover,focus,pressed}-state-layer-*`, focus ring `--mo-sys-state-focus-indicator-*` |
| Open, close, Lateral (0.19.9) | the shared transitions (`plans/2026-12-01-page-transitions.md`, rules 1, 7 and 8) | `--mo-sys-motion-spring-slow-spatial` and its `-duration` (the full-screen slide), `--mo-sys-motion-spring-fast-effects` and its `-duration` (the quick fade) |
| Spacing | none of its own: the grid's and the bar's tokens | `--mo-ref-space-*` only where a token above does not cover it |

**Missing:** nothing. The page, its bar, the grid and the Lightbox exist. The only new code is the shared page-view behaviour, which is not a component.

## Checks

- `theme/blocks/carousel/script.ts` tests: open by the arrow and by `Show all`, close by the back arrow and `popstate`, a reload with the view
  open shows the normal page; the address never changes; Back closes the Lightbox, then the view; focus returns; no entry is left; reduced motion fades instead of sliding.
- `check:screens`: the page open on a phone and a computer, with and without a header, and the Lightbox opened from it. Add the units to
  the carousel's area file (skill `checks`).
- The demo's `/blocks/carousel/` (and the Cards carousel's page) show both kinds of carousel. Before and after screenshots in the pull
  request.
- Release note in English and Danish (skill `release-notes`), with a patch changeset into `feature/0.19.8`.
