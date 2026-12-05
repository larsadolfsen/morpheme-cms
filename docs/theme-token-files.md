# Theme token files

Owner request, 16 Nov 2026: "convert all tokens to their own css". Every custom-property declaration of the theme lives in
`theme/styles/tokens/`, apart from the rules that use it, so a session that works on one component opens one small file.

This was a move: no token changed name or value, and none was removed. Renames and pruning are separate work.

## Layout

A token file has the same selector, the same `@media` and `@layer` wrappers and the same order as the declaration had in its
stylesheet. Each stylesheet imports its own token files, so a theme that imports `ui.css` or `blocks.css` without `base.css`
(`site/themeImport.test.mjs`) still gets its tokens. The folder is the stylesheet the tokens came from:

| Folder | Imported by | What is in it |
| :--- | :--- | :--- |
| `tokens/ui/` | `ui.css` | the UI components' defaults: type scale, elevation levels, M3's state opacities, the parts' own variables |
| `tokens/blocks/` | `blocks.css` | the blocks' variables (`--block-*`, `--motion-*`, `--section-*`) |
| `tokens/cards/` | `cards.css` | the card tokens of the Cards CSS (`cards.css`) |
| `tokens/lists/` | `lists.css` | the list tokens of the Lists CSS (`lists.css`) |
| `tokens/base/` | `base.css` | what every theme has: spacing, density, the Tailwind `@theme` names, `--panel-*`, `--theme-*` (from the site shell's files, then `base.css`) |
| `tokens/material/` | `global.css` | the standard theme's look, Material 3: its colours' swaps, shape steps, elevation values, grid, state layers |

Material's tokens stay out of `base.css`: a theme that imports only `base.css` must not get Material's values.

In each folder:

- `ref.css`: the named scales the rest is built from: the Tailwind `@theme` namespaces, `--mo-space-*`, `--mo-shape-*`,
  `--mo-elevation-*` and the type scale `--type-*`.
- `sys.css`: every other token that is not a part's own: `--mo-*` roles, density, grid, state layers, `--block-*`, `--motion-*`,
  `--section-*`, `--panel-*`, `--theme-*`.
- `comp/<component>.css`: one file per component, for the part's own `--button-*`, `--list-*` and so on. The file is named after the component as Material 3 names it (`button`,
  `icon-button`, `top-app-bar`, `progress-indicator` …), so a later rename of the tokens needs no second move.

## What stayed, and why

- `--tw-*` declarations (Tailwind's own) and everything inside `@utility`: Tailwind owns them. (The text's colours are not: `--mo-comp-prose-*`, `tokens/base/comp/prose.css`.)
- The section-colour swaps in `global.css` are pure token declarations, so they moved with the same selectors
  (`:root, :is(.mo-text-section.mo-is-…) > *, .mo-editor-text .ProseMirror > …`). Their rules that draw things stayed.
- Rules that set a token and also draw something are split by property: the tokens go to the token file under the same
  selector, the rest stays. A comment goes with the next token it sits above, and the heading comment of a rule that was only
  tokens goes with it.

## Checks that read the files

`check:css-tokens` counts unprefixed names per file (`scripts/css-tokens-allowlist.json`, `files`), now per token file.
`check:colors` and `check:css-values` allow the same lines in the token files as before. `check:density` and the tests of
`theme/styles/` read a stylesheet together with its token files.

## Adding a token

1. Pick the folder by where the value is set: the stylesheet whose rules read it (`ui`, `blocks`, `base`), or `material` when
   it is the standard theme's look (`global.css`).
2. Pick the file: `ref.css` for a scale, `sys.css` for a role or setting, `comp/<component>.css` for one part's variable.
3. Write it on the selector it needs (`:root`, a section, a class), in the same `@layer` and `@media` as a rule would be.
   Nothing unprefixed on `:root` (`docs/css-tokens.md`).
4. A new file is imported by its folder's stylesheet.
5. A `--mo-sys-*` or `--mo-ref-*` token with a plain default (one literal on `:root`: a colour, a length in `px` or `rem`, a number, a
   time) is registered: run `node scripts/gen-token-registry.mjs`, then Prettier (`check:token-registry` fails when the files are out of date).
   A rule reads every `--mo-` token with no fallback, `var(--mo-comp-x)` (`CLAUDE.md`, *No backwards compatibility, no fallback*). A
   `--mo-comp-*` token follows the token pattern (`CLAUDE.md`, *Every value is a token*; skill `theme`, section 3;
   `docs/superpowers/plans/2026-12-04-token-pattern.md`):
   - It takes M3's name. Where M3 prints a colour and an opacity, both are tokens, and a third token holds their mix in its declaration.
     A token with no M3 name is listed in `scripts/m3-tokens.ours.mjs` with its reason.
   - It is declared on the component, `:where(.mo-<component>)`, in `@layer components`; Material's value in
     `tokens/material/comp/<component>.css` on the same selector, in the same layer, imported after, so it wins by order. Declared there,
     it follows the section, the surface and the mode the component sits in.
   - A context (a toolbar, a menu, a sheet's header that changes the component inside it) sets M3's tokens on the component inside it,
     `<context> .mo-<component> { … }`, never on itself and never a current-value token. Each is listed under *Contexts* below.
   - A theme sets a component's tokens on the component, unlayered, and the system tokens on `:root`; for a context that should differ,
     it sets the token on that context's selector too. It sets M3's tokens, never a current-value token.

## Contexts

A context sets a component's M3 tokens on the component inside it (*Adding a token*, step 5). Each pull request of 0.19.10 that moves a
component to the token pattern writes its contexts here: the tokens, the context selector and its file. A row for a component not yet
moved names the selector that sets its tokens today.

| Token | Context | File |
| :--- | :--- | :--- |
| `--mo-comp-button-filled-container-color`, `--mo-comp-button-elevated-selected-surface` | `.mo-block-cards__primary .mo-block-cards__card`, `.mo-block-cards__secondary .mo-block-cards__card`, `.mo-block-cards__tertiary .mo-block-cards__card` | `theme/styles/tokens/ui/comp/button.css` |
| `--mo-comp-icon-button-standard-icon-color` and `-unselected-icon-color` | `.mo-text-field__container .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css` |
| `--mo-comp-icon-button-small-container-height`, `-small-icon-size` | `:where(.mo-sheet__container).mo-is-bottom[data-wide='side-sheet'] > .mo-sheet__header .mo-icon-button`; Material: `:where(.mo-is-bottom) .mo-sheet__header .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css`, `theme/styles/tokens/material/comp/icon-button.css` |
| `--mo-comp-icon-button-small-container-height`, `-standard-*-icon-color` and `-hovered-` and `-focused-state-layer-color` | `.mo-snackbar .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css` |
| `--mo-comp-icon-button-standard-*`, `-standard-selected-container-color`, `-filled-container-color`, `-filled-icon-color` and the filled state layer colours | `:where(.mo-toolbar).mo-is-vibrant .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css` |
| `--mo-comp-icon-button-standard-selected-container-color`, `-standard-selected-icon-color` and its state layer colours | `:where(.mo-toolbar).mo-is-standard .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css` |
| `--mo-comp-icon-button-filled-container-color`, `-filled-icon-color`, `-filled-*-state-layer-color`, `-standard-selected-icon-color` and its state layer colours | a section on Primary, Secondary or Tertiary or with an image, and the editor's nodes of one, `… .mo-icon-button` | `theme/styles/tokens/ui/comp/icon-button.css` |
| `--mo-comp-icon-button-small-container-height` | `.mo-editor-screen-bar .mo-icon-button`, `[data-search-controlled] .mo-search-view__header .mo-icon-button` | `src/editor.css` |
| `--mo-comp-icon-button-standard-icon-color`, `-standard-selected-icon-color` | `.mo-editor-color-tile .mo-icon-button` | `src/editor.css` |
| `--mo-comp-fab-primary-surface` | the same three card selectors | `theme/styles/tokens/ui/comp/fab.css` |
| `--mo-comp-text-field-affix-color`, `--mo-comp-text-field-icon-color`, `--mo-comp-text-field-label-color`, `--mo-comp-text-field-supporting-color` | the same three card selectors | `theme/styles/tokens/ui/comp/text-field.css` |
| `--mo-comp-exposed-dropdown-menu-icon-color`, `--mo-comp-menu-group-label-text`, `--mo-comp-menu-item-icon-color`, `--mo-comp-menu-item-supporting-text` | the same three card selectors | `theme/styles/tokens/ui/comp/menu.css` |
| `--mo-comp-chip-disabled-line`, `--mo-comp-chip-disabled-selected-surface`, `--mo-comp-chip-disabled-text` | the same three card selectors | `theme/styles/tokens/ui/comp/chip.css` |
| `--mo-comp-search-bar-text`, `--mo-comp-search-view-group-label-text` | the same three card selectors | `theme/styles/tokens/ui/comp/search.css` |
| `--mo-comp-dialog-icon-color`, `--mo-comp-dialog-supporting-text-color` | the same three card selectors | `theme/styles/tokens/ui/comp/dialog.css` |
| `--mo-comp-bottom-sheet-handle-focus` | the same three card selectors | `theme/styles/tokens/ui/comp/bottom-sheet.css` |
| `--mo-comp-card-icon-color`, `--mo-comp-card-subhead-color`, `--mo-comp-card-supporting-color`, `--mo-comp-outlined-card-focus-outline-color` | the same three card selectors | `theme/styles/tokens/ui/comp/card.css` |
| `--mo-comp-list-item-overline-text`, `--mo-comp-list-item-supporting-text`, `--mo-comp-list-item-trailing-text`, `--mo-comp-list-list-item-leading-icon-color`, `--mo-comp-list-segmented-focus-surface`, `--mo-comp-list-segmented-hover-surface`, `--mo-comp-list-segmented-pressed-surface` | the same three card selectors | `theme/styles/tokens/ui/comp/list.css` |
| `--mo-comp-badge-surface` | the same three card selectors | `theme/styles/tokens/ui/comp/badge.css` |
| `--mo-comp-switch-gap` | `.mo-list__item-control .mo-switch` | `theme/styles/tokens/ui/comp/switch.css` |
| `--mo-comp-checkbox-gap` | `.mo-list__item-control .mo-checkbox`, `.mo-list__item-select-box.mo-checkbox` | `theme/styles/tokens/ui/comp/checkbox.css` |
| `--mo-comp-radio-button-gap` | `.mo-list__item-control .mo-radio-button` | `theme/styles/tokens/ui/comp/radio.css` |
| `--mo-comp-loading-indicator-container-height`, `-container-width`, `-active-indicator-size`, `-active-indicator-color` | `:is(.mo-button__busy, .mo-icon-button__busy) > .mo-loading-indicator` | `theme/styles/tokens/ui/comp/loading-indicator.css` |
| `--mo-comp-loading-indicator-container-height`, `-container-width`, `-active-indicator-size`, `-active-indicator-color` | `.mo-editor-fab__busy` | `src/editor.css` |
| `--mo-comp-progress-indicator-active-indicator-color` | `.mo-editor-score-<tone> .mo-circular-progress-indicator` | `src/editor-ui.css` |
| `--mo-comp-progress-indicator-circular-size` | `.mo-editor-score-ring-large .mo-circular-progress-indicator` | `src/editor-ui.css` |
| `--mo-comp-text-field-label-surface` | `.mo-date-picker__input` (the dialog's surface behind an outlined field's name) | `theme/styles/tokens/ui/comp/text-field.css` |

## Fonts

Material 3 has two typefaces, `md.ref.typeface.brand` and `md.ref.typeface.plain`, and the theme has the same two: `--mo-ref-typeface-brand` and
`--mo-ref-typeface-plain`, declared once in `tokens/base/ref.css` and again by Material in `tokens/material/ref.css`. The `-font` token of seven
type styles, baseline and emphasized (display large, medium and small, headline large, medium and small, and title large), reads
`--mo-ref-typeface-brand`; the other eight read `--mo-ref-typeface-plain` (`tokens/ui/ref.css`, `theme/styles/typescale.test.mjs`). A theme sets
its fonts only through these two tokens, and no rule reads a font family any other way. A font family is not registered (*Registered tokens*).

## Registered tokens

A theme that writes a faulty value, `--mo-sys-color-primary: banana` or `--mo-sys-shape-corner-large: 3 apples`, must still draw a
valid page. A `var(--x, fallback)` cannot do it: the faulty value is a valid custom property, so its fallback never applies and the
property that reads it becomes invalid (black text, a 0 radius, no background). `@property` can: a token registered with a syntax drops
a value that does not fit and keeps its `initial-value`.

`theme/styles/tokens/<origin>/registry.css` (written by `scripts/gen-token-registry.mjs`, never by hand) registers 153 tokens of
the origins `base`, `ui`, `blocks` and `material`, and the 45 colour roles `colorsCss` writes into the page. Each is `inherits: true`
with its default as `initial-value`:

- The default is the literal in the token's `:root` rule in the first folder that declares it (base, ui, blocks, lists, cards, type,
  material), so a theme that imports only `base.css` never gets Material's value. A colour role's default is the standard colours' light
  value (`defaultColors`).
- A length is written in `px`: `initial-value` cannot hold `rem` or `em` (the whole rule is dropped).
- Not registered: a token whose value is a `var()`, an expression (`calc()`, `clamp()`), a list, a shadow, an easing, a font family, a
  bare `0` (a number or a length), a font-relative or percentage unit (a registered length resolves where it is declared, not where it is
  read), or a token some file writes a value the syntax would reject (`auto`, `none`).
- What the default is for a theme that writes a faulty value: light mode's value for a colour (also in dark mode), and the first value of
  a token that a media query changes (the grid gutter is 16px, not 24px, when a theme's value is faulty on a wide screen). A faulty
  value in a token that is not registered (one that points at another token) is not caught; the token it points at is.
- A registered length reads in `px` (`getPropertyValue` gives `24px`, not `1.5rem`), and a registered colour in `rgb()` or `color()`.

## Public tokens (contract 8)

A theme or an app may read the tokens of the public parts listed in `docs/app-contract.md`, *Public imports*. The shared Divider is one: `theme/ui/Divider.tsx`, `dividerClass`, `.mo-divider` with `.mo-is-inset`, `.mo-is-middle-inset` and `.mo-is-vertical`, and its tokens `--mo-comp-divider-thickness` and `--mo-comp-divider-color`. A token only one block uses stays declared on that block.
