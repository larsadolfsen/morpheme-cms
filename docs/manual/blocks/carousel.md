# Carousel

The Carousel block shows items, mostly images, that scroll sideways, in one of M3's four layouts. Type: `carousel`.

## Overview

- Built of the theme's `Carousel` (`theme/ui/Carousel.tsx`); an item that is a card is the theme's `Card`; drawn by `theme/blocks/carousel/View.tsx` [`theme/blocks/carousel/View.tsx`, header comment].
- M3 component: Carousel (Expressive: layouts multi-browse, uncontained, hero, full-screen; the uncontained multi-aspect ratio and the centre-aligned hero are designs of the last two) [M3: components/carousel/guidelines, Usage].
- Contract: `src/standard/carousel/` (`index.tsx`, `view.ts`, `load.ts`, `shared.ts`); look: `theme/blocks/carousel/` (`View.tsx`, `script.ts`, `sizes.mjs`) and `theme/styles/blocks/carousel.css`. How the files fit: [definition.md](definition.md).
- It is a block of its own, not a setting of Cards. Group *Insert › cards*, icon `view_carousel`; a new block starts as Multi-browse, M3's first layout [`src/standard/carousel/index.tsx`].
- The items are typed in place; *Block settings* holds the layout, header and card style [`src/standard/carousel/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].

## Fields

Block fields:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `layout` | `multi-browse`, `uncontained`, `hero`, `full-screen` | `multi-browse` | M3's names and order; each choice carries M3's "Best used for" as its hint. Always set. |
| `multiAspectRatio` | on or off | off | Only with `uncontained`: items of different widths, each by its own `aspect`. |
| `centerAligned` | on or off | off | Only with `hero`: the large item in the middle. |
| `header` | text | none | A heading above the row. With a header, an arrow icon button opens the *Show all* page; without one, a text button `Show all` sits under the row. |
| `design` | outlined (empty), `filled`, `elevated` | outlined | The card items' variant; only in the layouts that take cards. |
| `color` | surface (empty), `primary`, `secondary`, `tertiary` | surface | Only with `design: filled`. |
| `ratio` | `1:1`, `4:5`, `3:4`, `2:3`, `3:2`, `4:3`, `16:9` | `3:2` | The ratio of a card item's image; not in the multi-aspect ratio layout, where each item has its own. |
| `items` | a list of items | none | See below. |

Item fields (`items`):

| Field | Values | Notes |
| :--- | :--- | :--- |
| `media` | image (empty, the default), `video`, `icon`, `none` | A carousel may mix them. `icon` and `none` are for a card. |
| `card` | on or off | The item is a Card in the block's variant. Only in the uncontained layouts. |
| `image`, `alt` | an image of the site, its alternative text | With an image. Cut to the card's ratio when the item is a card. |
| `video`, `thumbnail` | an address, a still of the site | With a video. The alternative text applies to the still. |
| `icon`, `iconColor` | a Material Symbol, a colour role | With an icon. |
| `aspect` | auto or one of `9:16` to `16:9` | Only in the multi-aspect ratio layout: the item's width follows it. |
| `title`, `subhead`, `text` | text | The item's brief label; on a card its headline, subhead and supporting text. |
| `href` | a page of the site | The item (or the whole card) is one link. Not on a video, and not on a card with buttons. |
| `buttons`, `divider` | buttons as in [buttons.md](buttons.md); on or off | The card's action area; only on a card with no page. |

[`src/standard/carousel/index.tsx`; `src/standard/carousel/view.ts`]

- Shared text `more` (*Blocks › Carousel*): the text at the end of a card item that is a link [`src/standard/carousel/shared.ts`].
- Every layout is offered for every item, also a card with only an icon and text; the editor decides [owner, 25 Nov 2026: "no the editor decides", `specs/2026-11-25-carousels-every-size-design.md`, open point 1].

## Look

- Classes: `mo-block-carousel` on the root with `mo-has-header` and `mo-has-cards`; the parts `__bar`, `__header`, `__heading`, `__item`, `__item-media`, `__item-label`, `__item-title`, `__item-subhead`, `__item-text`, `__item-icon`, `__card`, `__card-icon`, `__card-more`; an item with no image or video has `mo-has-no-media`; a filled card on a colour takes `mo-block-carousel__primary`, `__secondary` or `__tertiary`. The card items use their own class, never the Cards block's [`theme/blocks/carousel/View.tsx`].
- Tokens (declared in `theme/styles/tokens/{base,material,ui}/comp/carousel.css`): `--mo-comp-carousel-large-item-width` (12.5rem), `-small-item-min-width` (2.5rem), `-small-item-max-width` (3.5rem), `-item-container-shape` (the extra-large corner), `-full-screen-radius` (none), `-gap`, `-contained-gap`, `-height`, `-full-screen-height`, `-bleed`. Values written by the script on the row and the items (`--mo-comp-carousel-item-width`, `-mask-inset`, `-mask`, `-item-aspect`, `-widest`) are current values and a theme never sets them [`theme/styles/tokens/ui/comp/carousel.css`; `docs/css-tokens.md`].
- Items change size and snap as they scroll in multi-browse, hero and full-screen; uncontained items keep one size and run past the edge; a full-screen item is one at a time [M3: components/carousel/guidelines, Layouts; `theme/ui/Carousel.tsx`].
- Images tell the browser how wide they are drawn (`sizes.mjs`): multi-browse and uncontained have their own values; the other layouts use `(min-width: 600px) 352px, 100vw`. The first screen's images load first (`EAGER_IMAGES` = 3), the others lazily [`theme/blocks/carousel/sizes.mjs`; owner, 28 Nov 2026: the first screen first, bytes never above before (`sizes.mjs`, comment)].
- The *Show all* page lists every item in the theme's grid, with a back arrow and the header as its title [`theme/blocks/carousel/View.tsx`; M3: components/carousel/accessibility, Requirements on scrolling pages].

## Guidelines

- **Pick the layout by use.** Multi-browse for many visual items at once; Uncontained for text-heavy or stacked image-and-text items; Hero for a few spotlighted items; Centre-aligned hero for centred large items; Full-screen for immersive, taller-than-wide content [M3: components/carousel/guidelines, Usage, "Best used for"].
- **Multi-browse on a phone.** Show up to three items when they carry text; more only if each stays easy to understand [M3: components/carousel/guidelines, Multi-browse].
- **Multi-aspect ratio only for items of different widths.** Widths run from 9:16 to 16:9 [M3: components/carousel/guidelines, Uncontained multi-aspect ratio].
- **Full-screen is for portrait.** Do not use it in landscape, and use snap scrolling there [M3: components/carousel/guidelines, Full-screen].
- **Items are visible.** Every item is fully visible on screen except in the uncontained layout [M3: components/carousel/guidelines, Usage].
- **Make every item reachable without scrolling sideways.** *Show all* below the row, or the arrow next to the header; the page repeats the header [M3: components/carousel/accessibility, Requirements on scrolling pages]. Full-screen needs neither.
- **Cards only where the item may hold text.** Uncontained items can show text above or below without masking it [M3: components/carousel/guidelines, Uncontained].
- **Use the theme's `Carousel` and `Card`.** Never write a carousel's markup or script [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/carousel/` shows every layout [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*). The *Show all* behaviour above is M3's behaviour, built, not a WCAG rule.

## Code differs

- **`design`** is the field's name; the decision names it `style` [owner, 3 Dec 2026, `specs/2026-12-03-shared-item-design.md` §12].
- **Item keys.** `title`, `subhead`, `text`; the shared item has `headline`, `supportingText`, `media` [same spec].
- **Older stored layouts.** `layoutOf` in `src/standard/carousel/view.ts` reads a stored `multi-aspect-ratio` or `hero-center` and a Cards block that was a carousel (`FORMER`, `lib/migrate-carousel.mjs`). The decision keeps no reader of an older form [owner, 3 Dec 2026: "no fall back in code eg aliases"; CLAUDE.md, *No backwards compatibility, no fallback*].
- **Deviation record.** `docs/material-deviations.md` CAR2 (24 Nov 2026) says the block has *Show all* with or without a header and no page that opens; `View.tsx` now opens a *Show all* page and uses the arrow button with a header, as M3 prints. The page states the code's M3 behaviour.

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/carousel/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same four layouts and fields; a theme sets the carousel's M3 tokens and may replace `theme/blocks/carousel/View.tsx`; content, not the theme, decides the layout.
