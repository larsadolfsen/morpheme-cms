# Switch

A switch turns one setting on or off, and the change takes effect at once. The CMS's part is `Switch` (the theme's), used in the editor through `Switch` and `SwitchRow` in `src/ui.tsx`.

## Overview

- Use a switch for a setting or a standalone option with two states, on and off, where the effect starts at once and needs no Save [M3: switch/guidelines "The effects of a switch should start immediately, without needing to save"].
- Use radio buttons ([radio-button.md](radio-button.md)) when only one item of a list can be chosen, and checkboxes when several can; a switch is not a button and not a choice between opposites (use a connected button group for those) [M3: switch/guidelines, Alternate selection controls].
- M3 prints no Expressive variant of the switch, so baseline M3 applies. The M3 switch has a taller and wider track than M2, new colour mappings and an optional icon in the handle [M3: switch/overview, Differences from M2].

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Track | 52dp wide, 32dp high, 2dp outline, shape `md.sys.shape.corner.full` | M3: switch/specs |
| Handle | unselected 16dp; with icon 24dp; selected 24dp; pressed 28dp; shape `md.sys.shape.corner.full` | M3: switch/specs |
| State layer | 40dp, shape `md.sys.shape.corner.full` | M3: switch/specs |
| Target | 48dp | M3: switch/specs |
| Icon | 16dp, selected and unselected | M3: switch/specs |
| Colour roles | track: `surface-container-highest` off, `primary` on; outline: `outline`; handle: `outline` off, `on-primary` on, `primary-container` on hover, focus and press when on; icon: `primary` on, `surface-container-highest` off | M3: switch/specs, Color; tokens `md.comp.switch.*` |
| Label | `on-surface`; supporting text `on-surface-variant` | M3: switch/specs "Adjacent text label color" |

- Class names: `mo-switch` (a `<label>`, a setting row), `mo-switch__icons` (with icons in the handle), `mo-switch__track`, `mo-switch__input` (the native `<input type="checkbox" role="switch">`, drawn with `appearance: none` as the track), `mo-switch__handle` (its `::before` is the state layer), `mo-switch__icon`, `mo-switch__icon-on`, `mo-switch__icon-off` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-switch-track-width`, `-selected-track-color`, `-unselected-handle-color`, `-pressed-handle-width`, the hover, focus, pressed and `-disabled-*` families; `docs/m3-tokens/md.comp.switch.json`), declared on `:where(.mo-switch)` in `theme/styles/tokens/ui/comp/switch.css`, in `@layer components`. Where M3 prints a colour and an opacity (the disabled track, handle and icon), both are tokens and a `-mix` token holds the mix. A state only switches the current-value tokens (`--mo-comp-switch-paint-track`, `-paint-handle`, `-paint-icon`, `-paint-handle-width`, `-state-layer` and others); one rule in `theme/styles/ui/switch.css` paints [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 5; no fallback, CLAUDE.md *No backwards compatibility, no fallback*].
- Tokens that are not M3's (the gap before the track, the focus indicator, the setting row's) are in the same file and in `scripts/m3-tokens.ours.mjs` [token pattern rule 3]. The row around the name is a setting row: [setting-row.md](setting-row.md).
- Props (`theme/ui/Switch.tsx`): `label` (required), `hideLabel` (only screen readers say it), `supporting` (a line under the label), `checked`, `icons` (`'both'`: a check on, a cross off; `'selected'`: the check only; none: no icon), `className` (on the label); other attributes (`name`, `value`, `disabled`, `onChange`, `data-…`) go on the `<input>`. With `onChange` the switch is controlled (`checked` is its state), without it `checked` is the start. `switchClass(icons)` gives the classes to Astro markup.
- The handle's size, position and colour move with a spring (`--mo-sys-motion-spring-*`), and not at all under reduced motion.
- M3's text omits the values of the state-layer opacities and the focus indicator; they are M3's token values as declared in `docs/m3-tokens/md.comp.switch.json` and `theme/styles/tokens/ui/comp/switch.css`.

## Guidelines

- On the site use `Switch` from `@theme/ui/Switch`. In the editor use `SwitchRow` (`src/ui.tsx`: the name before the switch with `hint` under the name) and, only at the end of a row that already names it (a block's row on its app's page, `AppList.tsx`), `Switch`. Both set `icons="both"`, so the icon in the handle shows the state. Never write a switch `<input>` or its CSS yourself [skill `developer`, *The hard rule*].
- Always give the switch an inline label that says what happens when it is on: short and direct, never text inside the switch [M3: switch/guidelines, Label text]. The label names the setting (`Promotion`, `Internal links`), never `Activated`; where words give the status they are `On` and `Off` [CLAUDE.md, *Word choice*]. The switch shows its state with the track and the icon, so no On or Off text sits beside it [M3: switch/guidelines, Anatomy].
- Use only clear on and off icons in the handle (a check and a cross), not a moon or an edit icon [M3: switch/guidelines, Anatomy].
- Do not apply density to switches: the target stays 48dp [M3: switch/accessibility "Avoid applying density by default"].
- Keyboard: Tab focuses the handle; Space or Enter toggles it. The label is the adjacent text, and when it is ambiguous the accessible name is made more descriptive [M3: switch/accessibility; MWG: forms].
- A theme sets the M3 tokens on `.mo-switch`, unlayered, and may replace the part with its own `ui/Switch.tsx`; it never sets a current-value token (`--mo-comp-switch-paint-*`). A list row that holds the switch sets `--mo-comp-switch-gap: 0` in its own context [token pattern rules 6 and 8; skill `theme`]. An app draws switches with `@theme/ui/Switch` only.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/switch/overview, /specs, /guidelines, /accessibility · MWG: forms · Every site: gets the same switch and tokens; a theme changes it by setting its M3 tokens on `.mo-switch`.
