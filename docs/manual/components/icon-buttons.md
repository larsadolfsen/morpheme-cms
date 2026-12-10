# Icon buttons

An icon button runs one action with only an icon. The CMS's part is `IconButton`, drawn as Material 3 Expressive prints it (default and toggle, four colour styles, five sizes, three widths, two shapes).

## Overview

- Use an icon button for a common, easily understood action, in an app bar, a card or a toolbar; use only a few at once. A default icon button can open another element, such as a menu or search. A toggle icon button is a binary choice, such as favorite or bookmark; never make an overflow menu button a toggle [M3: icon-buttons/guidelines, Usage, Placement and Selection].
- The icon has a clear, unambiguous meaning. The label names the action (`Add to favorites`, `Send message`), never the icon [M3: icon-buttons/overview; icon-buttons/accessibility, Labeling elements].
- Colour styles, highest emphasis first: filled (key actions such as download or delete; use it sparingly), tonal (secondary action beside a high-emphasis one), outlined (medium emphasis), standard (low emphasis, or on a colourful surface) [M3: icon-buttons/guidelines, Color].
- Size and width carry emphasis: the main action is the most prominent; buttons of similar importance have the same size [M3: icon-buttons/guidelines, Size & width].
- In a button group, adjacent icon buttons respond to one another when pressed: [button-groups.md](button-groups.md). A button with a label: [buttons.md](buttons.md).

## Specs

| Size | Height | Icon |
| :--- | :--- | :--- |
| Extra small | 32dp | 20dp |
| Small (default) | 40dp | 24dp |
| Medium | 56dp | 24dp |
| Large | 96dp | 32dp |
| Extra large | 136dp | 40dp |

[M3: icon-buttons/guidelines, Size & width; tokens `md.comp.icon-button.<size>.*` in `docs/m3-tokens/`.] Widths are narrow, default and wide; for the small size the space on each side of the icon is 4dp, 8dp and 14dp (`narrow`, `default` and `wide` `leading-space` and `trailing-space`). Corners: round is full at every size; square is 12dp (extra small, small), 16dp (medium), 28dp (large, extra large); pressed is 8dp, 8dp, 12dp, 16dp, 16dp [M3: icon-buttons/specs, Button corner radius]. The outline of an outlined button is 1dp.

| Style | Default | Toggle off | Toggle on |
| :--- | :--- | :--- | :--- |
| Filled | primary, on primary | surface container, on surface variant | primary, on primary |
| Tonal | secondary container, on secondary container | same | secondary, on secondary |
| Outlined | no fill; outline variant edge; on surface variant | same | inverse surface, inverse on surface |
| Standard | no container; on surface variant | on surface variant | primary |

[M3: icon-buttons/specs, Color. Other roles are allowed when container and icon keep 3:1 contrast.] The standard button's container shows only with its state layer.

- States: enabled, disabled, hovered, focused, pressed. A pressed button takes the pressed corner; a toggle that is on changes from round to square, and from square to round if it rests square [M3: icon-buttons/specs, States and Shape morph].
- Target: extra small and small icon buttons keep a 48x48dp target, also inside another component; do not apply density to them. The CMS paints the target as an invisible area (48dp on touch, 44dp for a mouse) in `theme/styles/ui/target-size.css` [M3: icon-buttons/specs, Target sizes; icon-buttons/accessibility "Avoid applying density by default"].
- Class names: `mo-icon-button` with `mo-is-standard`, `-filled`, `-tonal`, `-outlined`; `mo-is-xsmall`, `-medium`, `-large`, `-xlarge` (none for small); `mo-is-narrow`, `-wide` (none for default); `mo-is-square` (none for round); `mo-icon-button__selected-icon`, `-unselected-icon`, `-busy` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-icon-button-filled-container-color`, declared on `:where(.mo-icon-button)` in `@layer components`. A kind, size, width or state only switches the current-value tokens (`--mo-comp-icon-button-container`, `-icon`, `-outline`, `-outline-width`, `-state-layer`); one rule paints. No `var()` fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7].
- Props (`theme/ui/IconButton.tsx`): `icon`, `label` (required: the accessible name), `kind` (`standard` default, `filled`, `tonal`, `outlined`), `size`, `width`, `shape`, `selected` (a boolean makes it a toggle, `aria-pressed`; never with `href`), `badge` (a count, or `true` for a dot), `busy`, `href` (a link). `iconButtonClass()` gives the classes to Astro markup.

## Guidelines

- Use `IconButton` or `IconLink` from `src/ui.tsx` in the editor (they add the tooltip and take `shortcut`), `SiteIconButton` from `src/themeUi.ts`, and `IconButton` from `@theme/ui/IconButton` on the site. Never write an icon button's markup or CSS yourself [skill `developer`, *The hard rule*].
- Every icon button shows a tooltip with its label on hover (`Tooltip`; the editor's wrappers do it) [M3: icon-buttons/guidelines, Behavior; icon-buttons/accessibility, Hover].
- A toggle shows the outlined icon off and the filled icon on; `IconButton` draws the filled one where the icon has one. Where it has none, M3 raises the weight to semibold (bold if that is too little), so that selection shows in two properties, not colour alone [M3: icon-buttons/guidelines, Anatomy].
- Icons are Material Symbols drawn by name through the shared `Icon` (CLAUDE.md, *Icons are Material Symbols*).
- A count or dot on an icon button is `badge`, drawn by `Badge`: [badges.md](badges.md). The `label` says what the badge says.
- `busy` disables the button and sets `aria-busy`; after 200ms the icon becomes a loading indicator of the same size and the button keeps its size [code: `theme/ui/IconButton.tsx`; M3: loading-indicator].
- The icon needs 3:1 contrast with its surface [M3: icon-buttons/accessibility]. A theme sets M3 tokens on `.mo-icon-button`, unlayered, never a current-value token; an app draws icon buttons with `@theme/ui/IconButton` only [token pattern rule 8; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/icon-buttons/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same kinds, sizes and widths from the same tokens; a theme changes an icon button by setting its M3 tokens on `.mo-icon-button`, and an app passes `kind`, `size`, `width`, `label` and `icon` only.
