# The carousel and the Lightbox: what M3 prints that we miss (plan)

Owner, 1 Dec 2026: "Go through md3 pages to see what we missed", then "Your job is to make sure we align with md3 at first priority".
Found by the M3 audit (`specs/2026-12-01-m3-gap-register.md`) and checked by the Architect on the real pages with Playwright, 1 Dec 2026.
Written by the Architect. No code here.

**Version: sections 1 and 2 in 0.19.8, section 3 in 0.19.9** (owner, 1 Dec 2026: "Finish the carouselle in 0.19.8 including show all"). The carousel is finished in 0.19.8 with its Show all page
(`plans/2026-12-01-carousel-show-all-page.md`), so its next and previous buttons (1) and its whole text (2) go with it, for the carousel
dev after the Show all page. Zoom in the Lightbox (3) is 0.19.9's, with the Lightbox's transitions.

## 1. Next and previous buttons on a computer

**What M3 prints** (`/foundations/desktop/components`, *Ensure carousels work with desktop inputs*, read 1 Dec 2026):

- "For better cursor and keyboard interaction control, carousels can display direct targets for navigation when hovered."
- "Only hero carousels have built-in next and previous actions. If adding these buttons to other carousels, they should appear when the
  carousel is hovered or focused."
- The page's video: "When hovered, a multi-browse carousel can show next and previous buttons". It shows two round icon buttons with a
  chevron (`chevron_left`, `chevron_right`), over the row's two edges, centred in its height; they appear when the pointer enters the row
  and go when it leaves.
- Carousel, Accessibility: "Avoid adding buttons into the carousel container or beside it." The desktop page is the newer and more
  specific rule for pointer and keyboard; it keeps the buttons hidden until hover or focus, so they don't cover the row the rest of the
  time.

**What we do today:** nothing. `theme/ui/Carousel.tsx` has no next or previous button in any layout (the dots are only given by the
Testimonials slider).

**The decision:**

1. **Hero** (start and center aligned): next and previous are built in, as M3 says. They always show where there is a mouse or touchpad
   (`@media (pointer: fine)`), and on any device while focus is within the row.
2. **Every other layout** (multi-browse, uncontained, multi-aspect ratio, full-screen): the same two buttons, shown only while the row is
   hovered (`@media (hover: hover)`) or has focus within it (`:focus-within`). On a touch screen they never show; a swipe does it.
3. **One step:** next scrolls by one item in hero and full-screen (M3: "Hero carousels swipe through one item at a time"), and by the
   width of the items in view in the others (M3: "Multi-browse carousels scroll through many items at once"). Previous does the same the
   other way. A button at the end it can't go past is hidden, not disabled.
4. **Right to left:** the chevrons and the direction are mirrored.
5. **Reduced motion:** the scroll is instant.
6. **Keyboard:** the arrow keys keep their current behaviour (item to item). The buttons are reachable by Tab inside the row's group,
   with their names *Previous* and *Next* (existing texts first; otherwise added in English and Danish).

**Tokens and components.** `IconButton` (`theme/ui`), the filled tonal kind that the video shows (a container in the secondary
container colour), at its small size, with `Icon` `chevron_left` and `chevron_right`; its own `--mo-comp-icon-button-*` tokens and
state layers. Placed with `--mo-ref-space-*` only where the button's tokens don't cover it. The scroll uses the springs where it is
animated (`--mo-sys-motion-spring-default-spatial`). **Missing:** nothing.

## 2. Text cut off with no way to read it

**What M3 prints** (`/foundations/writing/text-truncation`, read 1 Dec 2026):

- "Information should always be available to readers, even if text is truncated or wrapped."
- "Truncated text can be replaced with an ellipsis if the text is available through a tooltip or link."
- "If there's an ellipsis, but no way to show the truncated text, it is not accessible."
- "Use links to reveal truncated text when space is limited, such as the ability to click a linked card to see an expanded view of its
  text."

**What we do today:** `theme/styles/blocks/carousel.css` clamps an item's title, subhead and text to one line. An item that is a link
shows the rest on its page; an item that is not a link has no way to show it.

**The decision:** the **Show all page** is the expanded view. On it, every item's title, subhead and text show in full (no clamp), so
the carousel keeps its one line and nothing is lost. A Cards carousel shows its cards on the page as the Cards block draws them, with
their whole text. No tooltip and no new control.

**Tokens and components:** the page's own (`plans/2026-12-01-carousel-show-all-page.md`, *Tokens and components*); the text keeps the
item's type styles. **Missing:** nothing.

## 3. Zoom in the Lightbox

**What M3 prints:**

- `/foundations/interaction/gestures` (read 1 Dec 2026): "Double tap: Two quick taps allows people to zoom in and out of content."
  "Pinch … A photo can be pinched outward to a full screen view."
- `/foundations/desktop/interaction`, *Zooming & panning* (read 1 Dec 2026): "Support zooming and panning across pointer, keyboard, and
  touch inputs". "Single-pointer control: Include dedicated + and - icon buttons". "Touchpads: Support a two-finger pinch-to-zoom
  gesture". "For zoom-first content, people should be able to pan by clicking and dragging with a mouse or touchpad once zoomed in."
  "People should be able to swipe, scroll, or click and drag to pan zoomed-in content."

**What we do today:** `theme/ui/lightboxControl.ts` swipes and scrolls between images; nothing zooms.

**The decision:**

1. **Zoom in and out:** a double tap or double click on the image; a pinch on a touch screen and a two-finger pinch on a touchpad; the
   `+` and `-` keys; and two icon buttons, *Zoom in* and *Zoom out*, in the Lightbox's bar beside the close button (the single-pointer
   way M3 asks for). Zoom goes from fit (1x) to the image's own size, never beyond it. A double tap toggles between fit and 2x at the
   point tapped.
2. **Pan when zoomed:** drag with a finger, mouse or touchpad, and scroll. While zoomed, a swipe pans the image and does not move to
   the next one; back at fit, it moves to the next as today.
3. **Moving to another image** resets the zoom to fit.
4. **The large file:** zoom loads the image's largest copy from its `srcset` (never upscales the shown one).
5. **Reduced motion:** the zoom steps happen at once.
6. **Screen readers:** the buttons have names; the current zoom is not announced (M3 prints nothing for it).

**Tokens and components:** `IconButton` (standard, as the Lightbox's close button) with `Icon` `zoom_in` and `zoom_out`, in the
Lightbox's own bar; `--mo-comp-lightbox-surface` and `--mo-comp-lightbox-ink`; the springs for the animated zoom. **Missing:**
nothing.

## Checks

- `theme/ui/Carousel` and `theme/blocks/carousel/script.ts` tests: the buttons are built into hero; in the other layouts they show on
  hover and on focus within and never on a touch-only device; one step per layout; hidden at either end; mirrored right to left.
- The Show all page shows full title, subhead and text.
- Lightbox tests: double tap, `+` and `-` keys, the buttons, the zoom range, pan while zoomed, a swipe that pans instead of moving, the
  reset on a move, the largest copy from `srcset`.
- `check:screens` units in the carousel's area file: a hovered multi-browse carousel on a computer, a hero carousel, the Lightbox zoomed.
- The demo's `/blocks/carousel/` shows it. Before and after screenshots in the pull request.
- Release note in English and Danish, with a patch changeset into the version's feature branch (`feature/0.19.8` for 1 and 2, 0.19.9's
  for 3).
