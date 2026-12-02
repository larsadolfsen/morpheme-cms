# The carousel at rest, and images that fill their items (plan)

Owner, 2 Dec 2026, on the demo's `/blocks/carousel/` on a phone: "The images don't fill their boxes and a white strip/padding is forced
down over the image at each side after resting", "Furthermore the carouselles should 'rest' with an image at the left side", and "What
we agreed upon was that the 8px strip shouldn't be visible". Then "Yes write it and send it to the pm". Written by the Architect. No code
here.

**Version: 0.19.8**, for the carousel dev, as one pull request into `feature/0.19.8`. It is the leaving slide-out the owner placed in
0.19.8 on 2 Dec 2026, and replaces #1363's clip.

**What went wrong.** The owner agreed only that the previous item's 8 px strip is not visible at rest. It reached the dev as a 16 px clip
on both sides (#1363, `clip-path: inset(0 var(--mo-comp-carousel-rest-strip))` in `theme/styles/blocks/carousel.css`). That clip paints
over any image that rests in those 16 px. Separately, a multi-aspect item takes its width from the ratio stored on the item, and its
image is fitted inside the item (`object-fit: contain`), not filling it. When the stored ratio differs from the file, the gap shows the
blurred preview.

## What M3 prints

Read with Playwright on 2 Dec 2026 (`/components/carousel/overview`, `specs`, `guidelines`, `accessibility`):

- Multi-browse: "Leading/trailing padding 16dp", "Padding between elements 8dp".
- Uncontained: "Leading padding 16dp", "Padding between elements 8dp"; "shows items that scroll to the edge of the container";
  "Uncontained carousel items bleed over the padding on each side when scrolling".
- Uncontained multi-aspect ratio: "only have leading padding, with 8dp of padding between items"; "Item widths can range anywhere
  between 9:16 for min width size to 16:9 for max width".
- "Carousel items must be fully visible on-screen (except for the uncontained layout)."
- Scrolling: "Snap-scrolling: Scrolled items snap to the carousel's layout"; for uncontained, "Both default scrolling and snap-scrolling
  work well with this layout".

## The spec

1. **Images fill their items.** In the multi-aspect ratio layout an item is as wide as its own image, by the image's real width and
   height (read from the file at build; in the editor, from the image itself), kept between 9:16 and 16:9. The image always fills its
   item (`object-fit: cover`, as in the other layouts), so no band and no blurred preview ever shows beside it. The ratio stored on an
   item is not used in this layout. A video keeps its own ratio as today.
2. **Every carousel rests with a whole image at the left.** Every layout snaps, so at rest a whole item starts at the 16 dp leading
   padding (at the right when the page is right to left). Multi-browse, hero and full-screen already snap to their layout; uncontained
   and multi-aspect now snap too (M3: snap-scrolling "work[s] well" there).
3. **The previous item's 8 px strip is not visible at rest.** With the first whole item 16 dp in and 8 dp between items, 8 px of the
   previous item would show in the leading padding; at rest it does not. While the row moves, items pass through the padding to the
   screen's edge (M3: they "bleed over the padding on each side when scrolling").
4. **Nothing else is cut or hidden.** No clip over a resting item and no white strip over any image, on either side. On the trailing
   side the uncontained layouts run to the screen's edge and the screen cuts the next item, as M3 prints. Multi-browse and hero keep M3's
   layout, with every item fully visible.

Nothing beyond these four. Where the dev finds that M3 prints something else, the dev stops and tells the PM, who tells the Architect.

## Tokens and components

`Carousel` (`theme/ui`) and `theme/styles/blocks/carousel.css`, with the carousel's own `--mo-comp-carousel-*` tokens and the springs for
the movement. `--mo-comp-carousel-rest-strip` goes if nothing uses it after the change. **Missing:** nothing.

## Checks

- The carousel tests: in every layout, at rest after a swipe and after the arrow keys, an item's leading edge is 16 dp in; no part of the
  previous item shows; no resting item is clipped; a multi-aspect item's ratio is its image's real one (within 9:16 to 16:9); its image
  fills it.
- `check:screens` units in the carousel's area file: a phone at rest in each layout of the demo's `/blocks/carousel/`.
- Before and after screenshots on a phone and a computer in the pull request, including "Uncontained with multi-aspect ratio".
