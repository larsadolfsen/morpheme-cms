# Price cards

The Price cards block puts one to four cards side by side, each with a name, a price, a text, a list of what is included and a button. Type: `pricecards`.

## Overview

- Built of the theme's `Card`, as M3's outlined card, with the name as the headline, the price as the subhead, the text as the supporting text and the button in the action area [`theme/blocks/pricecards/View.tsx`; M3: components/cards/guidelines, Anatomy].
- What is included is the theme's `List`, one item for each point with a leading check, inside the card [`theme/blocks/checklist/Checks.tsx`; M3: components/cards/overview, "Contents can include … lists"].
- It stays a standard block [owner, 5 Dec 2026: "keep aa block"; `specs/2026-12-05-1-0-contract-settlement-design.md` §2.3].
- Contract: `src/standard/pricecards/` (`index.tsx`, `view.ts`, `load.ts`); the button is the Buttons block's (`src/standard/buttons/fields.ts`, [buttons.md](buttons.md)). Look: `theme/blocks/pricecards/View.tsx`. How the files fit: [definition.md](definition.md).
- Group *Insert › cards*, icon `paid`. Everything is typed on the card: name, price, unit, text, the points as a list, the button's label, and a switch for *Highlighted*. The block has no *Block settings* [`src/standard/pricecards/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- The block has no heading, label or intro of its own: they are the text's [`src/standard/pricecards/view.ts`, header comment; `theme/blocks/pricecards/View.tsx`].
- The prices are written by hand. A site's own price list is an app's block, never this one [`src/standard/pricecards/index.tsx`, header comment].
- The demo shows it on `/blocks/price-cards/` [`scripts/demo-blocks.mjs` `blockPages`].

## Fields

One field, `items`, a list of at most four cards. Each card has:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `name` | text, at most 40 characters | none | Required. The card's heading, level 3. |
| `price` | text, at most 20 characters | none | Required. Written as it shows ("49", "$12", "From 9"). |
| `unit` | text, at most 30 characters | none | What the price is for, shown after it ("per month"). |
| `text` | text | none | The supporting text. |
| `features` | a list of lines of text | none | *Points*. Each line is one item with a check. |
| `buttons` | at most one button, as a Buttons block's | none | Without one, the card has no button. It never takes the shared buttons. |
| `featured` | on, off | off | *Highlighted*. |
| `badge` | text, at most 20 characters | none | *Label*. Only with `featured` on. Empty: no label. |

[`src/standard/pricecards/index.tsx`; `src/standard/pricecards/view.ts` `priceCardOf`]

- **Empty parts leave no gap.** A card shows only the parts it has: no unit, text, points or button takes space [`src/standard/pricecards/view.ts` `priceCardOf`].
- **Highlighted** marks one card as the one to choose. More than one may be highlighted; the block does not stop it [`src/standard/pricecards/view.ts`].
- The button is typed on the card; its target, kind and icon are in the button's menu. The buttons' fields and kinds are on [buttons.md](buttons.md) [`src/standard/pricecards/index.tsx`, comment on `inline`].
- **The block's card.** In the editor the card in the text says each card's name and price, separated by `·` [`src/standard/pricecards/index.tsx` `detail`].

## Look

- Classes: `mo-block-pricecards__plans` on the block's root (in the text it takes `mo-is-in-text`), `mo-block-pricecards__plans-list` on the list with `mo-block-pricecards__plans-<n>` for the number of cards, `mo-block-pricecards__plan` on each card, `mo-is-featured` on the highlighted one, and `mo-block-pricecards__plan-<part>` for `badge`, `price`, `amount`, `unit`, `features` and `buttons` [`theme/blocks/pricecards/View.tsx`; `docs/class-names.md`].
- **Columns.** The cards are in one column until the block's own width reaches 34 rem. Then two or four cards sit in two columns; from 40 rem three cards sit in three; from 56 rem four cards sit in four. It follows the block's width, not the window's [`theme/styles/cards.css`; MWG: `card`, "Base the layout on the card's available space, not the viewport"; `responsive-design`].
- **Gap.** The cards are `--mo-comp-card-gap` apart (8 dp) [`theme/styles/cards.css`; M3: components/cards/specs, Measurements, "Padding between cards 8dp max"; `docs/material-deviations.md`, *Where Material 3 is silent*].
- **The card.** An outlined card [`theme/ui/Card.tsx`; M3: components/cards/specs, Outlined card]. Its colours, outline and states are the Card's M3 tokens (`--mo-comp-outlined-card-*`) [`docs/css-tokens.md`].
- **The price.** The amount is as large as the card has room for, between headline small and display small (`16cqi`); the unit follows it in a muted colour [`theme/styles/cards.css`].
- **The label.** A pill in the accent colour over the name, in label medium. The highlighted card has a 2 px edge in the accent. M3 prints no card part for a price or a label, so they stay the card's content [`theme/styles/cards.css`; `docs/material-deviations.md`, *Where Material 3 is silent*, Cards].
- **The points.** A list without dividers, a check before each line [`theme/blocks/checklist/Checks.tsx`; `theme/styles/tokens/cards/comp/list.css`].
- **The button.** At the bottom of the card, across its width, so the buttons of cards side by side are in line [`theme/styles/blocks/cta-prices.css`; `theme/styles/cards.css`].

## Guidelines

- **One subject per card.** A card is one plan: its name, its price, what it holds and one action [M3: components/cards/guidelines, Usage, "Use a card to display content and actions on a single topic"].
- **One highlighted card.** Highlight the plan to choose, and label it [`src/standard/pricecards/index.tsx`, header comment].
- **At most four cards** [`src/standard/pricecards/index.tsx` `maxItems`].
- **Use the theme's `Card` and `List`.** Never write a card's markup or CSS [skill `developer`, *The hard rule*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Dead rules.** The stylesheets still hold rules for forms the block no longer draws: `mo-block-pricecards__prices`, `__list`, `__row`, `__row-<part>` and `__cards` with its parts (`theme/styles/blocks/cta-prices.css`, `theme/styles/cards.css`), and the `block-price-*` entries of `docs/class-names.md`. No markup uses them; the decision keeps nothing for an old form [owner, 3 Dec 2026: "no fall back in code eg aliases"; CLAUDE.md, *No backwards compatibility, no fallback*].
- **The card's root.** MWG says a card's root is an `<article>`. The block's cards are `<li>` elements of a `<ul>` with no `<article>` inside [MWG: `card`, Guidelines; `theme/blocks/pricecards/View.tsx`].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility · MWG: `card`, `responsive-design` · Every site: gets the same one to four plans; a theme changes the card through the Card's M3 tokens and `theme/blocks/pricecards/`.
