# Cards

A card holds content and actions about a single subject. The CMS's part is `Card` (`theme/ui/Card.tsx`) with `CardMedia`, drawn as baseline Material 3 prints it: three variants, elevated, filled and outlined. The Cards block that a writer sets up is built of it: [../blocks/cards.md](../blocks/cards.md).

## Overview

- Use a card to show content and actions on one subject. Content is easy to scan and shows a clear hierarchy. A card may be an entry point to deeper detail or navigation [M3: cards/guidelines, Usage].
- Do not force content into cards where spacing, headlines or dividers give a simpler hierarchy [M3: cards/guidelines, Usage, Don't].
- Three variants give the same legibility and function, so the choice is style alone: elevated has a shadow and separates more than filled and less than outlined; filled separates least; outlined has a boundary and the most emphasis [M3: cards/guidelines, Usage].
- M3 prints no Expressive variant of a card [M3: cards/overview, Differences from M2]. M3 lists web as unavailable; the CMS follows the specs and guidelines [M3: cards/overview, Availability & resources].
- Cards in a collection (a grid, a vertical list, a carousel) share the same resting elevation unless one is picked up or dragged. Filter and sort controls sit outside the collection and apply to every card in it [M3: cards/guidelines, Cards in a collection]. The grid is `.mo-staggered-grid` (`docs/theme-grid.md`); the carousel is [carousel.md](carousel.md).
- A card holds buttons ([buttons.md](buttons.md)), icon buttons, chips, selection controls such as [checkbox](checkbox.md), a link in the supporting text, or an overflow menu at its upper-right or lower-right corner [M3: cards/guidelines, Actions].

## Specs

| Variant | Container | Outline | Resting elevation | Hovered | Dragged |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Elevated | surface container low | none | level 1 (1dp) | level 2 (3dp) | level 4 (8dp) |
| Filled | surface container highest | none | level 0 | level 1 | level 3 (6dp) |
| Outlined | surface | outline variant, 1dp | level 0 | level 1 | level 3 (6dp) |

Focused and pressed keep the resting elevation. Hover state layer 8%, focus and pressed 10%, dragged 16%, in on surface. The focus indicator is 3dp, secondary, 2dp outside. Disabled: container opacity 38% (outlined: outline 12%). The icon is 24dp in primary [M3: cards/specs, Tokens & specs; tokens `md.comp.elevated-card`, `md.comp.filled-card` and `md.comp.outlined-card` in `docs/m3-tokens/`].

| Attribute | Value |
| :--- | :--- |
| Corner radius | 12dp |
| Left and right padding | 16dp |
| Padding between cards | 8dp at most |
| Label text alignment | start |

[M3: cards/specs, Measurements.] M3 prints no other measurement; the space between the parts is the CMS's: media to headline 16dp, headline to subhead 4dp, to text 8dp, text to buttons 16dp (`--mo-comp-card-media-gap`, `-subhead-gap`, `-text-gap`, `-action-gap`).

- **Anatomy, in this order.** Container (the only required part), media (thumbnail, image or video), headline, subhead, supporting text, buttons. A divider separates regions: full width for content that expands or to separate interactive from non-interactive areas, inset to separate related content [M3: cards/guidelines, Anatomy and Dividers].
- **Text on images.** M3 advises against text or icons on an image; where it is needed, a scrim or a bounding shape gives the contrast [M3: cards/guidelines, Layering text, icons, and images].
- **Classes:** `mo-card` with `mo-is-outlined` (default), `mo-is-filled` or `mo-is-elevated`; `mo-is-dragged`, `mo-is-selected`, `mo-has-media`; parts `mo-card__media-slot`, `mo-card__media` (`CardMedia`), `mo-card__body`, `mo-card__icon`, `mo-card__headline`, `mo-card__subhead`, `mo-card__supporting`, `mo-card__content`, `mo-card__divider`, `mo-card__actions`, `mo-card__check`. `cardClass(kind, { dragged, media, selected })` gives the classes to Astro markup [`theme/ui/Card.tsx`; `docs/class-names.md`].
- **Tokens:** M3's names with the prefix, for example `--mo-comp-elevated-card-container-shape`, `--mo-comp-filled-card-container-color`, `--mo-comp-outlined-card-outline-color`; the CMS's own under `--mo-comp-card-` for the padding, the gap between cards, the spaces above and the headline, subhead, supporting text and icon type (`-headline-size`, `-icon-size` …). They are declared in `theme/styles/tokens/material/comp/card.css` and `theme/styles/tokens/ui/comp/card.css` (`docs/theme-token-files.md`).
- **Props** (`Card`): `kind` (`outlined` default, `filled`, `elevated`), `media` (an image or video at the top, edge to edge), `icon`, `headline` with `headingLevel` (2 to 6), `subhead`, `supporting`, `children` (what a block puts on the card: a table, a price list), `actions` with `divider`, `href` (the whole card is a link), `as` (`div`, `section`, `article`, `aside`, `figure`, `li`, or `button`), `dragged`, `selected` (a check mark and a change of surface colour); other attributes go on the element. `CardMedia` takes a `ratio` that reserves the box before the image loads [`theme/ui/Card.tsx`; owner, 24 Nov 2026: "each part keeps Material 3's names"].

## Guidelines

- **Use the part.** Use `Card` from `@theme/ui/Card`; in the editor use `SiteCard` from `src/themeUi.ts`. Never write a card's markup or CSS [skill `developer`, *The hard rule: no own components*].
- **A card is actionable or a container, never both.** A directly actionable card (`href`, or `as="button"`) has no buttons or links in it; the types allow `actions` only on a card that is neither. A non-actionable card has no hover state, no ripple and no role [M3: cards/accessibility, Interaction & style and Labeling elements; `theme/ui/Card.tsx`].
- **An actionable card** is one large touch target. It shows a ripple on touch and click, a hover state with a state layer and one elevation level up, and a focus indicator [M3: cards/guidelines, Primary action area; cards/accessibility, Touch, Cursor and Keyboard].
- **Focus.** A directly actionable card is one tab stop. A non-actionable card is no tab stop, but every button and link in it is, in reading order: headline, image, text, then buttons [M3: cards/accessibility, Focus and Labeling elements]. Space or Enter activates.
- **Images.** A decorative image is hidden from assistive technology [M3: cards/accessibility, Labeling elements].
- **Dragging and swiping** need a single-pointer alternative, such as a menu with the same actions. A card has one swipe action, holds no swipeable content, and a picked-up card gains elevation and sits above other content [M3: cards/accessibility, Dragging and dismissing; cards/guidelines, Gestures].
- **Expanding.** A card may expand with the container transform for a hero moment, or navigate with forward and backward. Card content that is taller than the card is cut, never scrolled inside the card; on a desktop an expanded card may scroll [M3: cards/guidelines, Behavior].
- **Small windows.** In a compact window consider a list instead of cards; on a large window use several columns and rearrange related cards into rows or carousels [M3: cards/guidelines, Adaptive design].
- **Colour on a section.** A card on a Primary, Secondary or Tertiary section follows the section's container colours through the remap in `theme/styles/tokens/material/sys.css` [CLAUDE.md, *Colours in editor-drawn block parts*].
- **A theme and an app.** A theme restyles a card through the tokens above, never through new classes. An app draws a card with `@theme/ui/Card` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Missing parts.** M3 prints a thumbnail (an avatar or logo), an overflow menu and selection controls on a card; `Card` has no prop for them. A caller puts them in `children` [M3: cards/guidelines, Media and Actions; `theme/ui/Card.tsx`].
- **A card dragged between places** is a state (`dragged`) only; the code has no pick-up-and-move or reorder for cards [M3: cards/guidelines, Gestures].

## Open

- **Children-only form.** `Card` draws its `children` as they are when none of the named parts is given, and `media={true}` says that the first child is a `CardMedia`. Whether this second form stays in the contract is not decided in any document I found [`theme/ui/Card.tsx`, header comment; CLAUDE.md, *No backwards compatibility, no fallback*].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility · MWG: none · Every site: gets the same three variants, measurements and parts; a theme restyles a card through the Card's M3 tokens and an app passes `kind`, `headline`, `subhead`, `supporting`, `media` or `actions` only.
