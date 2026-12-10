# Buttons

The Buttons block puts one or more buttons in the text, each to a page or to where the site's config says (booking, phone). Type: `buttons`.

## Overview

- Built of the theme's `Button` (`theme/ui/Button.tsx`), drawn by `theme/blocks/buttons/Buttons.tsx`, which a site's own buttons, the price cards, the cards' action area and the site's action bar use too [`theme/blocks/buttons/Buttons.tsx`, header comment].
- M3 component: Buttons (Expressive: default button, small size, round shape). The block offers four of M3's five colour styles [M3: components/buttons/overview "Five color options: elevated, filled, tonal, outlined, and text"; owner, 16 Nov 2026, see Guidelines].
- Contract: `src/standard/buttons/` (`index.tsx`, `fields.ts`, `view.ts`, `load.ts`, `shared.ts`); look: `theme/blocks/buttons/View.tsx` [CLAUDE.md, *The standard blocks*]. How the files fit: [definition.md](definition.md).
- The block has no settings of its own: only its list of buttons. It has no *Block settings* [`src/standard/buttons/index.tsx`].
- Group *Insert › buttons*, icon `ads_click` [`src/standard/buttons/index.tsx`].

## Fields

The block's one field is `items`, a list of buttons, typed where they stand. Each button has:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `label` | text, at most 30 characters | none | Typed on the button. Without it the button shows its target's text or the page's name. |
| `to` | a target from the site's config (`buttonTargets`: the booking sheet, the phone …) or `page` | the first target, else `page` | Required. A target that picks something (`pick`, a promotion on the page) adds a field `open` to choose it. |
| `open` | one promotion of the page being edited | none | Only for a target with `pick`; required there. A button whose pick is gone is not drawn. |
| `href` | a page of the site | none | Only a page; the address is where the button goes without JavaScript. |
| `kind` | `filled`, `tonal`, `outlined`, `text` | `filled` | A choice of four, shown as a button group. |
| `icon` | a Material Symbol, `arrow_forward` or `calendar_today` | none | The arrow is drawn after the text; every other icon before it. |

[`src/standard/buttons/fields.ts`; `theme/blocks/buttons/Buttons.tsx`; `src/standard/buttons/load.ts`]

- A new block has no buttons of its own and shows the **shared buttons** (*Blocks › Buttons*, `shared.ts`) until it has one. The shared list is empty to begin with [`src/standard/buttons/shared.ts`; `view.ts` `buttonsOf`].
- A target's text and what follows it (the phone number) come from the site's config; the button's own `label` replaces only the first part [`src/standard/buttons/fields.ts` `textOf`].
- The site's action bar (`bar`) draws the same buttons without what follows the text (the number is said to a screen reader through `aria-label`) and gives a button with no icon the one of what it does: calendar to book, phone to call, arrow to a page [`src/standard/buttons/load.ts`].

## Look

- Classes: `mo-block-buttons` on the root, with `mo-is-not-prose mo-is-in-text` on the site; each button is the theme's `.mo-button` with `mo-is-<kind>` [`theme/blocks/buttons/View.tsx`; `theme/ui/Button.tsx`].
- Layout: a column with a `0.75rem` gap below 600 dp; a wrapping row from 600 dp, with the buttons centred on the cross axis [`theme/styles/blocks/buttons-links.css`; `theme/styles/material/buttons-chips.css`].
- Size and shape are the theme's Button defaults: small (40 dp tall) and round. The block never sets a size [`theme/ui/Button.tsx` `buttonClass`; M3: components/buttons/specs, Configurations; `docs/m3-tokens/md.comp.button.small.json`].
- Colours and states are the Button's M3 tokens (`--mo-comp-button-…`, `theme/styles/tokens/…/comp/button.css`); the block declares none [`docs/css-tokens.md`].
- A button on a Primary, Secondary or Tertiary section needs no rule: its tokens read the section's roles [CLAUDE.md, *Colours in editor-drawn block parts*].

## Guidelines

- **Four kinds, never Elevated.** The block offers Filled, Tonal, Outlined and Text; Elevated is left out because it looks flat on the site's surface [owner, 16 Nov 2026, `src/standard/view.tsx` `blockButtonKinds`: "Material's five common buttons without Elevated"]. The theme's `Button` itself keeps all five.
- **One filled button per place.** Use Filled for the important action that completes a flow, ideally one on a page; Tonal for a lower-priority action; Outlined for medium emphasis, paired with a Filled one; Text for the lowest [M3: components/buttons/guidelines, Color styles].
- **Short labels.** One to three words, sentence case, on one line, never wrapped or truncated [M3: components/buttons/guidelines, Label text].
- **An icon helps, one only.** It sits before the label, never two in one button [M3: components/buttons/guidelines, Icon]. The arrow after the text is the theme's trailing icon for "go on".
- **Do not crowd.** Too many buttons break the hierarchy; put low-priority actions in text links or icon buttons [M3: components/buttons/guidelines, Usage].
- **Outlined and Text look like their neighbours.** Use a Filled or Tonal button next to chips or large text [M3: components/buttons/guidelines, Anatomy, Caution].
- **Type in place.** The label is typed on the button; target, kind and icon are in the button's menu; there is no sheet [owner, 26 Nov 2026: "from now on always inline editing where it makes sense"; `src/standard/buttons/index.tsx` `inline`]. The inline add actions follow M3's buttons: a text button for a low-priority add, an outlined one for medium emphasis [owner, 27 Nov 2026: "agree"; skill `developer`, section 4].
- **Where else the block is used.** The same fields and view serve the buttons on a card, a carousel item and a price card, so one change is made once [`src/standard/cards/view.ts`; `src/standard/carousel/index.tsx`].
- **Demo.** The examples are on `/blocks/buttons/` [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Saved `elevated`.** `kindOf` in `src/standard/buttons/view.ts` draws a saved `elevated` as tonal. The decision keeps no reader for an older form [owner, 3 Dec 2026: "no fall back in code eg aliases"; CLAUDE.md, *No backwards compatibility, no fallback*]; the code still has it.
- **A site's and an app's buttons may say `elevated`.** `ButtonKind` in `src/standard/view.tsx` keeps five kinds for them; the block's own kind is `BlockButtonKind` (four).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/buttons/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same four kinds and the same buttons; a theme restyles them through the Button's tokens and `theme/blocks/buttons/View.tsx`, an app draws buttons with `@theme/blocks/buttons/Buttons`.
