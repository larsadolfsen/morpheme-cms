# Chips

A chip is a short option in a set: it filters content, shows or removes something a person entered, offers a suggestion or starts a related action. The CMS's part is `Chip`, in a `ChipSet`, drawn as Material 3 prints it (four kinds, 32dp, 8dp corners).

## Overview

- Chips "help people enter information, make selections, filter content, or trigger actions". Use them for contextual, supplemental options; use buttons for the actions that move a person through a task [M3: chips/guidelines, Usage]. Buttons: [buttons.md](buttons.md).
- Chips appear in a set: never show a single chip by itself, and never make a chip the only way to finish or progress a task [M3: chips/guidelines, Usage].
- Choose the kind by purpose and author [M3: chips/guidelines, Usage, Variants]:

| Kind | Purpose | Written by | CMS use |
| :--- | :--- | :--- | :--- |
| `assist` | a smart or automated action; starts with a verb | the product | a link to something related; a post's tag |
| `filter` | one of a few filters for a collection; a noun, never a negative phrase | the product | the blog's categories, an image's format, the media library's filters |
| `input` | a discrete piece of information a person entered | the person | a page's keywords, a filter or choice that is removed with its cross |
| `suggestion` | a generated suggestion that narrows intent | the product | none drawn today |

- Chips are a set that can scroll sideways or wrap. A set of filter chips that needs more than two rows scrolls on one line; a filter set holds one behaviour, all single-select or all multi-select [M3: chips/guidelines, Filter chips].
- Many filter choices belong in a sheet, not in a row of chips [M3: chips/guidelines, Filter chips "Use a side sheet to organize many filter chips"].

## Specs

| Part | Value |
| :--- | :--- |
| Container height | 32dp (at density 0) |
| Container shape | 8dp corner radius |
| Icon size | 18dp |
| Padding at the ends | 16dp without icon, 8dp with a leading icon |
| Padding between elements | 8dp |
| Input chip avatar | 24dp, 12dp corners; 4dp before it, 8dp after it |
| Input chip close icon | target at least 48dp |

[M3: chips/specs, Assist, Filter, Input and Suggestion chip measurements.]

- Colour: a chip rests with no fill and an outline variant edge, its label and icon on surface variant. A chosen filter chip is the secondary container with the label and check in on secondary container. An elevated chip takes surface container low with elevation 1, and a dragged chip lifts to elevation 4. A disabled chip is 38% on surface for the label and 12% for the edge [M3: chips/specs, colour roles and States; chips/guidelines, Shadows and elevation].
- Elevation: use an outline on a normal background; elevate only on an image or other busy background. Never show a pressed state with elevation: the ripple shows it [M3: chips/guidelines, Shadows and elevation].
- States: enabled, disabled, hovered, focused, pressed (ripple), dragged [M3: chips/specs, States].
- Label: label large, as a button's. Keep it to 20 characters or fewer and skip articles [M3: chips/guidelines, Label text].
- Target: a chip has a 48dp target, the container may be smaller. An input chip's own button and its remove button each get a target; in a set an area reaches out half the gap to the next chip and never crosses it [M3: chips/guidelines, Accessibility; chips/specs "Target size for close icon"; `docs/material-deviations.md` DN4].
- Class names: `mo-chip` with `mo-is-assist`, `-filter`, `-input`, `-suggestion`; `mo-is-elevated` (not an input chip), `mo-is-dragged`, `mo-is-removable`; `mo-chip__check`, `mo-chip__avatar`, `mo-chip__trailing-icon`, `mo-chip__remove`, `mo-is-action`; the set is `mo-chip__set` with `mo-chip__set-wrap` or `mo-chip__set-scroll` (`docs/class-names.md`).
- Tokens (declared in `theme/styles/tokens/material/comp/chip.css`, read with no fallback): `--mo-comp-filter-chip-container-height`, `-container-shape`, `-unselected-label-text-color`, `-flat-unselected-outline-color`, `-flat-selected-container-color`, `-selected-label-text-color`; `--mo-comp-chip-padding`, `-padding-block`, `-gap`, `-font-size`, `-surface`, `-hover-line`, `-hover-text`, `-selected-hover`, `-selected-hover-shadow`, `-selected-check`, `-elevated-surface`, `-elevated-shadow`, `-elevated-hover-shadow`, `-dragged-shadow`, `-disabled-text`, `-disabled-line`, `-disabled-selected-surface`, `-avatar-size`, `-avatar-padding`. A theme sets them once; a section on a colour remaps the roles they point to [CLAUDE.md, *Colours in editor-drawn block parts*; token pattern rules 3 to 8].
- Props (`theme/ui/Chip.tsx`): `label` (a prop, never children), `kind`, `selected`, `elevated`, `disabled`, `dragged`, `icon`, `avatar` (an address, input chip), `trailingIcon`, `removeLabel` and `onRemove` (input chip), `href` (a link), `plain` (shown only, no action), `className`; other attributes go on the button or link. `ChipSet` takes `label` (its name for screen readers) and `layout` (`wrap` default, `scroll`). `chipClass()` and `chipSetClass()` give the classes to Astro markup.
- Element: a chip is a `<button type="button">` with `aria-pressed` (filter, input, suggestion), a link when it has `href` (`aria-current="page"` when selected), a `<span>` when `plain`. A removable input chip is a `<span>` holding the chip's button and a second button that removes it, named by `removeLabel`.

## Guidelines

- Use `Chip` and `ChipSet` from `@theme/ui/Chip` and `@theme/ui/ChipSet` on the site; in the editor use `FilterChip`, `InputChip`, `ChipField` and `ChipSet` from `src/ui.tsx`, and `SiteChip` from `src/themeUi.ts` for the other kinds. Never write a chip's markup or CSS yourself [skill `developer`, *The hard rule*].
- A filter chip draws a check before its label; the chosen one shows it, and a theme may hide it through `--mo-comp-chip-selected-check` [M3: chips/guidelines, Filter chips "appends a leading checkmark"; code: `chip.css`].
- Write an assist chip like a button, a short verb first (`Add tag`); write a filter chip as a noun [M3: chips/guidelines, Assist chips and Filter chips; CLAUDE.md, *Word choice*].
- Show assist chips after the primary content, for example below a card [M3: chips/guidelines, Assist chips].
- An input chip has a trailing remove icon and is the only kind that needs one. `ChipField` turns a typed word into a chip on Enter, on a comma or when the field is left; the cross removes it [M3: chips/guidelines, Input chips; code: `src/ui.tsx`].
- A chip on an image or a coloured section uses `elevated` or the section's own roles, never a fixed colour [M3: chips/guidelines, Shadows and elevation; CLAUDE.md, *Colours in editor-drawn block parts*].
- An icon is a Material Symbol, 18dp, through `Glyph` [CLAUDE.md, *Icons are Material Symbols*].
- A theme sets chip tokens on `:root` and may replace `ui/Chip.tsx`; an app draws chips with `@theme/ui/Chip` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/chips/overview, /specs, /guidelines, /accessibility · MWG: none (search "chips" found no guide for a chip) · Every site: gets the same four kinds, 32dp size and set layouts from the same tokens; a theme changes a chip by setting its M3 tokens, and an app asks for a `kind`, `selected` and an icon only.
