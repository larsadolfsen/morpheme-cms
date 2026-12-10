# Image grid

The Image grid block shows images from Files in a staggered grid of cards. A visitor can filter them by tag and open one bigger. Type: `imagegrid`.

## Overview

- Built of the theme's `Card` with `CardMedia`, `ImageFrame`, `ChipSet` and `Chip` (`kind="filter"`) and `Lightbox`; drawn by `theme/blocks/imagegrid/View.tsx` and made live by `script.ts`, which runs on every page that has the block [`theme/blocks/imagegrid/View.tsx`; `script.ts`, header comment].
- M3 components: Cards, with the three variants filled, elevated and outlined; Chips, as filter chips; the grid is M3's layout grid. M3 prints no Expressive variant of a card or a chip here, so baseline M3 [M3: components/cards/guidelines; components/chips/guidelines; foundations/layout/grids-spacing/grids].
- M3 prints no lightbox or image viewer. The theme's `Lightbox` is a modal dialog with the dialog's container and corner [`docs/material-deviations.md`, *The lightbox*, owner, 15 Nov 2026].
- Contract: `src/standard/imagegrid/` (`index.tsx`, `view.ts`, `load.ts`, `shared.ts`, `library.ts`, `filter.mjs`); look: `theme/blocks/imagegrid/`; CSS `theme/styles/blocks/row.css`, column tokens `theme/styles/tokens/blocks/comp/grid.css`. How the files fit: [definition.md](definition.md).
- Group *Insert › content*, icon `grid_view`. The heading and the intro are typed above the images; everything else is in *Edit* [`src/standard/imagegrid/index.tsx` `inline`, `edit`].
- Each image's alternative text, tags, caption and credit are its record's in Files (`src/fileRecords.mjs`). A picked image can have an alternative text of its own in the block [`src/standard/imagegrid/index.tsx`, header comment].

## Fields

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `show` | `tags`, `picked` | `tags` | `tags`: the images of Files with any of the block's tags, all images when none. `picked`: the images chosen in the block, in the order chosen. |
| `tags` | tags | none | Only with `show: tags`. |
| `picked` | a list of an image and its alternative text | none | Only with `show: picked`. The image is required. |
| `order` | `newest`, `oldest`, `random` | `newest` | Only with `show: tags`. Picked images keep the order they were chosen in. |
| `filter` | on, off | on | Visitors can filter by tag. |
| `start` | tags | none | Only with `filter` on: the tags that are on when the page opens. |
| `open` | on, off | on | A tap on a card opens the image bigger in the lightbox. |
| `showCaption`, `showTags`, `showCredit` | on, off | off | What a card shows besides the image. |
| `card` | `filled`, `elevated`, `outlined` | `filled` | One variant for every card. |
| `columns` | auto (empty), `2`, `3`, `4` | auto | Auto sets two, three or four columns by the window. |
| `max` | a whole number from 1 to 500 | 100 | The most images the block shows. |

[`src/standard/imagegrid/index.tsx`; `src/standard/imagegrid/filter.mjs` `maxOf`, `DEFAULT_MAX`]

- Shared texts (*Blocks › Image grid*): `filter`, `clear`, `count`, `empty`, `viewer`, `close`, `previous`, `next`, `zoomIn`, `zoomOut`, `linkName` and `position`, in the site's language [`src/standard/imagegrid/shared.ts`].

## Look

- **Grid.** A staggered grid (`mo-staggered-grid mo-block-imagegrid__grid`, `data-columns`) of cards. Each card holds the image and, if chosen, a subhead and supporting text [`theme/blocks/imagegrid/View.tsx`].
- **Card text.** The subhead is the credit and the tags joined by ` · `; the supporting text is the caption. Text is never laid over the image [`theme/blocks/imagegrid/View.tsx`; M3: components/cards/guidelines].
- **Filter.** Filter chips in a `ChipSet`, then a `Clear tags` button and a count that is announced (`aria-live="polite"`). An image shows only if it has all the chosen tags. A tag that would leave nothing is disabled. The chosen tags are kept in the address as `#tags=sea,food`, so a reload or a shared link keeps them [`theme/blocks/imagegrid/View.tsx`; `script.ts`; `src/standard/imagegrid/filter.mjs`].
- **When the filter shows.** Only when `filter` is on and the shown images have two or more tags between them. Chips are nouns [M3: components/chips/guidelines, "Filter chips should not present only a single option"].
- **Without JavaScript.** Every image shows, the filter stays hidden, and with `open` on each card is a link to its image [`theme/blocks/imagegrid/View.tsx`, `data-imagegrid-filter` with `hidden`].
- **Lightbox.** The theme's `Lightbox` opens at the tapped image and moves through the images that are shown. The card's image is the one it grows from and closes into [`theme/blocks/imagegrid/script.ts`].
- **Loading.** The first four images load eagerly and the first has `fetchpriority="high"`; the rest load lazily [`theme/blocks/imagegrid/View.tsx` `FIRST_ROW`; MWG: optimize-image-priority].
- Classes: `mo-block-imagegrid`, `mo-block-imagegrid__filter`, `__clear`, `__count`, `__empty`, `__grid` [`theme/blocks/imagegrid/View.tsx`].

## Guidelines

- **Pick one card variant for the block.** The three variants are filled, elevated and outlined; the block uses one for every card [M3: components/cards/guidelines, "There are three card variants"].
- **Use filter chips for tags, and only with a choice.** A filter needs two or more options [M3: components/chips/guidelines, "Filter chips should not present only a single option"].
- **Keep text off the image.** Put the caption in the card's supporting text [M3: components/cards/guidelines].
- **Give every image alternative text.** Write it in Files, or in the block for a picked image [`src/fileRecords.mjs`; `src/standard/imagegrid/index.tsx`].
- **Load the first row first.** Use `loading` and `fetchpriority`, not a preload link [MWG: optimize-image-priority; `theme/blocks/imagegrid/View.tsx`, comment on `<picture>`].
- **Use the theme's `Card`, `Chip` and `Lightbox`.** Never write their markup or CSS [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/image-grid/` [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/guidelines, https://m3.material.io/components/chips/guidelines, https://m3.material.io/foundations/layout/grids-spacing/grids · MWG: optimize-image-priority · Every site: gets the same grid, filter and lightbox; a theme changes them through the Card, Chip and Lightbox tokens and `theme/blocks/imagegrid/`.
