# Button groups

A button group holds buttons and icon buttons that relate to each other. The CMS's part is `ButtonGroup`, drawn as Material 3 Expressive prints it, in two kinds: standard and connected. The connected kind takes the place of the segmented button; the CMS draws no segmented button.

## Overview

- A group is an invisible container that adds space between buttons and changes their shape. It holds buttons and icon buttons of any size and shape and has no colour of its own [M3: button-groups/overview; button-groups/specs, Anatomy and Color].
- Standard: buttons move apart; the pressed one changes shape and width and its neighbours briefly change width. The group hugs the width of its buttons [M3: button-groups/guidelines, Usage and Anatomy].
- Connected: buttons sit joined. Pressing changes only the shape of the pressed button. Use it where the content is related and buttons can be selected, for a single-select or multi-select choice made with toggle buttons: choose an option, switch a view, sort a list. Do not use it when no button can be toggled. It spans the width of its container; give it a maximum width on a large window [M3: button-groups/guidelines, Usage and Anatomy].
- Do not mix colour styles in a connected group. Avoid standard icon buttons and text buttons in a group, since they have no container [M3: button-groups/guidelines, Color; button-groups/specs, Color].
- Segmented buttons: M3 no longer recommends them and names the connected group as their replacement [M3: button-groups/overview "Connected button groups replace the segmented button"]. The manual has no page for them; a choice that was a segmented button is a connected `ButtonGroup` with toggle buttons [skill `developer`, section 5; `docs/material-deviations.md` CG1].

## Specs

| Size | Standard: space between buttons | Connected: inner corner | Connected: space between |
| :--- | :--- | :--- | :--- |
| Extra small | 18dp | see Open | 2dp |
| Small | 12dp | 8dp | 2dp |
| Medium | 8dp | 8dp | 2dp |
| Large | 8dp | 16dp | 2dp |
| Extra large | 8dp | 20dp | 2dp |

[M3: button-groups/specs, Measurements.] The standard space keeps a 48dp target for extra small and small buttons; do not reduce it. The outer shape of a round connected group is fully round and its inner corners stay square at the sizes above; a square group uses the same corner sizes outside. A selected button in a connected group is fully round [tokens `md.comp.button-group.connected.<size>.*` in `docs/m3-tokens/`]. A group's height follows the buttons inside it, density included [M3: button-groups/specs, Density].

- Selection modes: single-select, multi-select and selection-required [M3: button-groups/specs, Configurations]. In the CMS, `selection="single"` selects one or none, `"multiple"` any number, `"required"` exactly one that cannot be turned off.
- Class names: `mo-button-group` with `mo-is-standard` or `mo-is-connected` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-button-group-standard-small-between-space` and `--mo-comp-button-group-connected-large-inner-corner-corner-size`, declared on `:where(.mo-button-group)` in `@layer components`. The group takes the size of its buttons; a standard group that mixes sizes takes the largest space. No `var()` fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7].
- Props (`theme/ui/ButtonGroup.tsx`): `kind` (`standard` default, `connected`), `label` (required: the group's name), `selection`, `value` or `defaultValue` (the selected values), `onChange`. With `selection`, each button has a `value` and the group sets `selected` on them. `buttonGroupClass()` gives the classes to Astro markup.

## Guidelines

- Use `ButtonGroup` from `@theme/ui/ButtonGroup` on the site, `SiteButtonGroup` from `src/themeUi.ts` in the editor, and `ConnectedButtons` from `src/ui.tsx` for two or three choices of a setting side by side. Never write a group's markup or CSS yourself [skill `developer`, *The hard rule*].
- Give all buttons in a group one size and one shape. Use several sizes only for a hero moment. Change a shape only for a selected button or for meaning [M3: button-groups/guidelines, Usage].
- Keep a group on one line; never wrap it. In a compact window use smaller, narrower buttons. A button at the trailing end may collapse into an overflow menu at a small breakpoint. Keep the main action the largest or most prominent at every breakpoint [M3: button-groups/guidelines, Adaptive design].
- A selected toggle button changes shape between round and square and takes its toggle colours; `aria-pressed` marks it, in `role="group"` with the group's `label` [M3: button-groups/guidelines, Behavior; M3 prints no ARIA roles, `docs/material-deviations.md`, *Where Material 3 is silent*].
- Focus lands on the first button, never the container; Tab moves to the group, the arrow keys, Home and End move inside it, Space or Enter selects. With `selection`, one button is in the tab order [M3: button-groups/accessibility, Initial focus and Keyboard navigation].
- Label each button as [buttons.md](buttons.md) and [icon-buttons.md](icon-buttons.md) say; the container needs no label for M3, and the CMS names it for screen readers [M3: button-groups/accessibility, Labeling elements].
- A theme sets the buttons' M3 tokens on `.mo-button` and `.mo-icon-button` and the group's on `.mo-button-group`, unlayered, never a current-value token. An app draws groups with `@theme/ui/ButtonGroup` only [token pattern rule 8; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/button-groups/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same two kinds from the same tokens; a theme changes a group by setting its M3 tokens, and an app lists buttons and icon buttons of one size inside `ButtonGroup`.
