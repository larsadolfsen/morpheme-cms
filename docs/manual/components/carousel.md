# Carousel

A carousel shows a scrollable row of items that emphasise visuals, with optional brief text. The CMS's part is `Carousel` (`theme/ui/Carousel.tsx`), drawn as Material 3 prints it. The Carousel block a writer sets up is built of it: [../blocks/carousel.md](../blocks/carousel.md).

## Overview

- Six layouts: multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero and full-screen. Any can be start- or center-aligned; center-aligned hero is the usual centered one [M3: carousel/overview; carousel/guidelines, Usage].
- Choose the layout by use [M3: carousel/guidelines, Usage, "Best used for"]:

| Layout | Best used for |
| :--- | :--- |
| Multi-browse | Browsing many visual items at once, such as photos; dynamic designs |
| Uncontained | Highly customised or text-heavy carousels, stacked image and text, traditional behaviour |
| Uncontained multi-aspect ratio | Items that really have different widths |
| Hero | Spotlighting very large visual items |
| Center-aligned hero | Centred, large visual items |
| Full-screen | Vertically scrolling feeds and immersive experiences |

- Items change size as they scroll and snap to the layout; their visuals move with a parallax effect [M3: carousel/overview].
- Two ways to scroll. Default scrolling, where items stop anywhere, is only for uncontained layouts. Snap scrolling aligns items to the layout when released and is for multi-browse, hero and full-screen; a full-screen carousel always snaps [M3: carousel/guidelines, Usage and Behavior].
- Every item is fully visible, except in the uncontained layout. Large items stay big enough to recognise [M3: carousel/guidelines, Usage].
- M3 lists web as unavailable; the CMS follows the specs and guidelines [M3: carousel/overview, Availability & resources].
- Use cards when the items need a lot of text: either the uncontained layout or a series of [cards](cards.md) [M3: carousel/guidelines, Anatomy, Item text].

## Specs

| Attribute | Multi-browse | Uncontained | Multi-aspect ratio | Hero and center-aligned hero | Full-screen |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Alignment | vertically centred | vertically centred | vertically centred | vertically centred | centred |
| Leading padding | 16dp | 16dp | 16dp | 16dp | 0dp |
| Trailing padding | 16dp | items bleed past it | none | 16dp | 0dp |
| Top and bottom padding | 8dp | 8dp | 8dp | 8dp | 0dp |
| Between items | 8dp | 8dp | 8dp | 8dp | 16dp |
| Item corner radius | 28dp | 28dp | 28dp | 28dp | 28dp |
| Large item | dynamic or set | one size | 9:16 to 16:9 | dynamic | one, edge to edge |
| Medium item | dynamic | none | none | none | none |
| Small item | 40 to 56dp | none | none | 40 to 56dp | none |

[M3: carousel/specs, the *Measurements* of each layout; the full-screen corner radius is not printed in the tables.] The uncontained multi-aspect ratio layout shows items of 16:9, 9:16, 1:1 and 3:4 [M3: carousel/specs, Uncontained multi-aspect ratio].

- **Layout counts.** Multi-browse shows at least one large, one medium and one small item; hero at least one large and one small; center-aligned hero one large and two small; full-screen one. A large item has a customisable maximum width that decides how many others fit [M3: carousel/specs; carousel/guidelines, Anatomy].
- **Item.** Container colour surface, level 0 elevation at rest and level 1 when hovered; hover state layer 8%, focus and pressed 10%; focus indicator 3dp in secondary, 2dp outside; disabled opacity 38%. The outlined item has a 1dp outline in outline [M3: carousel/specs, Tokens & specs; token `md.comp.carousel-item` in `docs/m3-tokens/`].
- **Classes:** `mo-carousel` with `mo-is-multi-aspect` (the multi-aspect ratio layout) or `mo-is-contained mo-is-multi-browse`, `-hero`, `-full-screen`; `mo-carousel__center` (a center-aligned hero); parts `mo-carousel__items`, `__item`, `__item-mask`, `__item-ring`, `__nav`, `__previous`, `__next`. `carouselClass(layout, alignment)` gives the classes to Astro markup [`theme/ui/Carousel.tsx`; `docs/class-names.md`].
- **Tokens:** `--mo-comp-carousel-large-item-width` (200dp), `-small-item-min-width` (40dp), `-small-item-max-width` (56dp), `-item-container-shape` (extra large, 28dp), `-full-screen-radius` (none), `-gap`, `-height`, `-full-screen-height`, `-bleed` (how far it reaches the phone's edges: the page gutter), `-rest-strip` (16dp). Declared in `theme/styles/tokens/{base,material,ui}/comp/carousel.css` (`docs/theme-token-files.md`). The script writes `--mo-comp-carousel-mask` (0 to 1) on an item while it shrinks, so text on it can fade [`theme/ui/carouselLayout.ts`].
- **Props** (`Carousel`): `items` (each `key`, `label` the item's name for a screen reader, `content`, `focusable`, `aspect`), `layout` (`uncontained` default, `multi-browse`, `multi-aspect-ratio`, `hero`, `full-screen`), `alignment` (`start`, `center`; hero only), `label`, `roleDescription`, `itemRoleDescription`, `previousLabel`, `nextLabel`, `itemsFocusable`, `indicatorLabels`, `className`. The row is a list with native scroll snap, so swiping works without script; the script (`theme/ui/carousel.script.ts`) lays out multi-browse and hero.

## Guidelines

- **Use the part.** Use `Carousel` from `@theme/ui/Carousel`; in the editor use `SiteCarousel` from `src/themeUi.ts`. Never write a carousel's markup, scroll or script [skill `developer`, *The hard rule: no own components*].
- **Multi-browse.** Avoid it for items with a lot of text or complicated imagery. At a compact breakpoint show up to three items when they have text; more only if every one stays easy to recognise [M3: carousel/guidelines, Multi-browse].
- **Uncontained.** Items keep one size and can carry text or other UI above or below without masking [M3: carousel/guidelines, Uncontained].
- **Multi-aspect ratio.** Only for items of different widths, from 9:16 to 16:9 [M3: carousel/guidelines, Uncontained multi-aspect ratio]. `aspect` is width over height and is kept in that range [`theme/ui/carouselLayout.ts` `aspectRange`].
- **Hero.** Snap scrolling, so people cycle one item at a time. At a compact breakpoint one large and one small item [M3: carousel/guidelines, Hero].
- **Full-screen.** Portrait only in compact and medium windows; never landscape; snap scrolling only; text and UI may lie on the image. It shows one item at a time [M3: carousel/guidelines, Full-screen and Adaptive design].
- **Item text** is optional and brief: at most two lines at a compact breakpoint unless the background is simple. Adapt it to the item's size: full title on a large item, hidden on a medium one, an abbreviated label on a small one [M3: carousel/guidelines, Anatomy].
- **Adaptive.** A compact window shows up to three items; larger windows show more and scale them [M3: carousel/guidelines, Adaptive design].
- **Next and previous buttons.** Only a hero carousel has them built in. Another layout may show them, only while the carousel is hovered or focused; they are never always on the carousel. They are drawn when `previousLabel` and `nextLabel` are given [M3: foundations/desktop/components, Ensure carousels work with desktop inputs; `theme/ui/Carousel.tsx`]. M3 elsewhere says to avoid buttons in or beside the carousel and never to cover it [M3: carousel/accessibility, Requirements on scrolling pages]; the desktop page is the specific rule for pointer and keyboard.
- **Pagination dots.** M3 prints that hero and full-screen carousels can include pagination dots on desktop [M3: foundations/desktop/components]. The part draws them only when `indicatorLabels` is given (not in the multi-aspect ratio layout). Colour `--mo-comp-carousel-dot-colour`; the chosen dot is a pill of `--mo-comp-carousel-dot-selected-width` [`theme/ui/Carousel.tsx`; `theme/styles/tokens/material/comp/carousel.css`].
- **Show all.** On a vertically scrolling page a carousel needs a way to see all its items without scrolling sideways: not for full-screen. Without a header, a *Show all* button below the carousel opens a page of all items in a vertical scroll, with 4dp padding. With a header, an arrow icon button (48dp) next to the header, in the same row, does the same, and the header is also on the page. Any other solution goes in nearby navigation or in buttons above or below the row [M3: carousel/accessibility, Requirements on scrolling pages; carousel/guidelines, Usage]. The block draws this: [../blocks/carousel.md](../blocks/carousel.md).
- **Focus.** Tab puts initial focus on the first item, never on the container; Tab or the arrow keys move between items; Up and Down arrows leave the carousel for the next element, such as *Show all*. Space or Enter activates an item. With `itemsFocusable` the row is no tab stop and the first item takes the focus [M3: carousel/accessibility, Initial focus and Keyboard navigation; `theme/ui/Carousel.tsx`].
- **Labels.** The container has the container role and a label; the label of each item says the item in focus and the total number of items. The part sets `role="region"`, `aria-roledescription` and a label on the row and on every item [M3: carousel/accessibility, Labeling elements].
- **Touch and pointer.** A tap changes the item's shape slightly and shows a ripple; a hover shows the state layer; a click shows a ripple [M3: carousel/accessibility, Interaction & style].
- **Reduced motion.** The parallax goes and items no longer grow as they come into view: all items are the same size and the row reaches the window's edges. A hero carousel then shows its small item partly. The CMS also scrolls without animation [M3: carousel/accessibility, Reduced motion; `theme/ui/carouselLayout.ts`, `theme/ui/carousel.script.ts`].
- **No autoplay.** The visitor decides the pace [`theme/ui/Carousel.tsx`, header comment].
- **A theme and an app.** A theme restyles a carousel through the tokens above and does not change the layouts' arithmetic. An app draws a carousel with `@theme/ui/Carousel` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*). The *Show all* behaviour above is M3's, built as M3 prints it; it is no WCAG rule.

## Code differs

- **Show all.** `docs/material-deviations.md` CAR2 (24 Nov 2026) says the Carousel block always has a `Show all` text button below the row, with or without a header, and no page. The page states M3's behaviour: a `Show all` page, and an arrow icon button next to a header. The code (`theme/blocks/carousel/View.tsx`) already opens a *Show all* page, from the arrow with a header and from the text button without one, so the record is out of date [owner, 21 Nov 2026: an older decision that differs from M3 does not carry over; CLAUDE.md, *Material 3 everywhere*].
- **Hover elevation.** M3 prints level 1 when an item is hovered; the item keeps no shadow, because the mask clips it. The owner kept this as CAR1 [`docs/material-deviations.md` CAR1, 21 Nov 2026].

## Open

- **Dots in the Carousel block.** M3 prints pagination dots for hero and full-screen carousels on desktop (foundations/desktop/components); the carousel's own page prints none. `Carousel` draws dots when given `indicatorLabels`, in any layout but multi-aspect ratio (the testimonials slider, the image viewer and the editor's gallery do); the Carousel block gives none, and CAR2 says it has no dots. Which layouts get dots, and whether the block draws them, is not decided in any document I found [`theme/ui/Carousel.tsx`; `docs/material-deviations.md` CAR2].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/carousel/overview, /specs, /guidelines, /accessibility; https://m3.material.io/foundations/desktop/components · MWG: none · Every site: gets the same layouts, measurements and keyboard behaviour; a theme sets the carousel's M3 tokens, and content decides the layout.
