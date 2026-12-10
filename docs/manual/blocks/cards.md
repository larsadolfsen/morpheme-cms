# Cards

The Cards block shows cards, each about one subject, with a headline, text and either one link or buttons. Type: `cards`.

## Overview

- Built of the theme's `Card` (`theme/ui/Card.tsx`), with `Buttons` for the action area, `Divider`, `Video` and `ImageFrame`; drawn by `theme/blocks/cards/LinkCards.tsx` [`theme/blocks/cards/LinkCards.tsx`, header comment].
- M3 component: Cards, in its three variants: outlined, filled and elevated. M3 prints no Expressive variant of a card, so baseline M3 [M3: components/cards/overview; components/cards/guidelines "There are three card variants"].
- Contract: `src/standard/cards/` (`index.tsx`, `view.ts`, `load.ts`, `shared.ts`, `cut.mjs`); look: `theme/blocks/cards/View.tsx` and `LinkCards.tsx`; CSS `theme/styles/cards.css`. How the files fit: [definition.md](definition.md).
- Group *Insert › cards*, icon `cards`. The cards are typed in place; *Block settings* holds only what applies to every card [`src/standard/cards/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].

## Fields

Block fields:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `design` | outlined (empty), `filled`, `elevated` | outlined | One choice for the whole block, not per card. |
| `color` | surface (empty), `primary`, `secondary`, `tertiary` | surface | Only with `design: filled`: the filled card's container colour. |
| `media` | `none`, `icon`, `image`, `video` | `icon` | One choice for the media area at the top of every card. |
| `ratio` | `1:1`, `4:5`, `3:4`, `2:3`, `3:2`, `4:3`, `16:9` | `3:2` | Only with `media: image`: one ratio for every card's image, so the cards stay aligned. No "Original". |
| `items` | a list of cards | none | See below. |

Card fields (`items`):

| Field | Values | Notes |
| :--- | :--- | :--- |
| `title` | text | The headline. Required. |
| `subhead` | text | One small line under it (a byline, a date, a place). |
| `text` | text | The supporting text. Optional: a card may be its headline alone. |
| `iconColor`, `icon` | a colour role, a Material Symbol | Only with `media: icon`. |
| `image`, `alt` | an image of the site, its alternative text | Only with `media: image`. The image is cut to the block's ratio (`cut.mjs`). |
| `video` | a YouTube or Vimeo address | Only with `media: video`. |
| `href` | a page of the site | The whole card is one link. Not on a video card, and not on a card with buttons. |
| `buttons` | a list of buttons, as in [buttons.md](buttons.md) | Only on a card with no page. No fixed maximum. |
| `divider` | on or off | A full-width line between the text and the buttons. Only on a card with buttons; kept when they go. |

[`src/standard/cards/index.tsx`; `src/standard/cards/view.ts`]

- Shared text `more` (*Blocks › Cards*): the text at the end of a card that is a link, in the site's language; the arrow follows it [`src/standard/cards/shared.ts`; `theme/blocks/cards/LinkCards.tsx`].
- A card with a page is one link and has no buttons; a video is played and is not a link [`src/standard/cards/view.ts`; M3: components/cards/guidelines, Actions, Primary action area "Cards can be one large touch target"].

## Look

- Classes: `mo-block-cards` on the list, `mo-block-cards__card` on each card (also `mo-card` with `mo-is-outlined`, `mo-is-filled` or `mo-is-elevated`), and the parts `__card-title`, `__card-subhead`, `__card-text`, `__card-more`, `__card-arrow`, `__card-icon`, `__card-picture`, `__card-video`, `__card-divider`, `__card-actions`. A filled card on a colour takes `mo-block-cards__primary`, `__secondary` or `__tertiary` on the list [`theme/blocks/cards/LinkCards.tsx`; `theme/styles/cards.css`].
- Layout: a grid, one column below 600 dp and two from 600 dp; the gap is `--mo-comp-card-gap`. Every card is as high as the tallest of its row, and the link or the buttons sit at the bottom [`theme/styles/cards.css`].
- Colours, corner radius and elevation are the Card's M3 tokens (`--mo-comp-outlined-card-…`, `--mo-comp-filled-card-…`, `--mo-comp-elevated-card-…`); the block declares none of its own except the gap and the part spacing [`docs/m3-tokens/md.comp.*-card.json`; `docs/css-tokens.md`].
- A filled card on Primary, Secondary or Tertiary is painted with M3's container of that colour and its on-colour, through the remap in `theme/styles/tokens/material/sys.css` [CLAUDE.md, *Colours in editor-drawn block parts*].
- A card that is a link lifts its image slightly on hover and moves the arrow [`theme/styles/cards.css`].

## Guidelines

- **The variant is style alone.** The three variants give the same legibility and function; choose by look. Elevated separates more than filled and less than outlined; filled is the quietest; outlined is the most emphasised [M3: components/cards/guidelines, Usage].
- **One style for the whole block.** A card's style stays one choice for the group [owner, 25 Nov 2026, `specs/2026-11-25-cards-highlighted-design.md`: the owner agreed "that a card's style (outlined, filled, elevated) stays one choice for the whole group"].
- **A card is about one subject.** Do not force content into cards where spacing, headlines or dividers make a simpler hierarchy [M3: components/cards/guidelines, Usage "Don't force content into cards"].
- **Hierarchy.** Headline, then subhead, then supporting text; media on top; actions last [M3: components/cards/guidelines, Anatomy].
- **Text on images.** M3 advises against it. The block puts no text on an image [M3: components/cards/guidelines, Layering text, icons, and images].
- **Dividers.** A full-width divider separates the actions; the block has no other [M3: components/cards/guidelines, Dividers].
- **Buttons on a card are the Buttons block's** (four kinds, no Elevated) [owner, 16 Nov 2026; [buttons.md](buttons.md)].
- **Use the theme's `Card`.** Never write a card's markup or CSS [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/cards/` shows every variant [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **`design`** is the field's name; the decision names it `style` [owner, 3 Dec 2026, `specs/2026-12-03-shared-item-design.md` §12].
- **Item keys.** A card's fields are `title`, `subhead`, `text`; the shared item has `headline`, `supportingText`, `media`, `avatar` [`specs/2026-12-03-shared-item-design.md`]. The code has not moved to the shared item.
- **Fallbacks in CSS.** `theme/styles/cards.css` reads `var(--mo-comp-card-shadow, 0 0 #0000)` and `var(--mo-comp-outlined-card-outline-color, var(--mo-comp-block-line))`; the decision allows no fallback in `var(--mo-…)` [CLAUDE.md, *No backwards compatibility, no fallback*].
- **A former block.** The code still reads a Cards block that was a carousel (`FORMER` in `lib/blocks.mjs`, `lib/migrate-carousel.mjs`); the decision keeps no reader of an older form [CLAUDE.md, same section].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same three variants and the same fields; a theme changes a card through the Card's M3 tokens and `theme/blocks/cards/`.
