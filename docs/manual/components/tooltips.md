# Tooltips

A tooltip names or explains the element it points at, on hover and focus. The CMS's part is `Tooltip` (the theme's, plain or rich); the editor names its icon buttons with the plain one through `useTooltip` in `src/ui.tsx`.

## Overview

- Two variants: a plain tooltip for a short label, and a rich tooltip for longer text with an optional subhead and up to two text buttons [M3: tooltips/overview; /guidelines].
- Use a plain tooltip on an icon-only button, and none on an element that already has a visible label [M3: tooltips/guidelines, Plain tooltips].
- Use a rich tooltip for text that explains a feature. Do not hide critical information in a tooltip: use a dialog [M3: tooltips/guidelines, Rich tooltips].
- M3 prints no Expressive variant of the tooltip, so baseline M3 applies. Rich tooltips have rounder corners and new colours compared with M2 [M3: tooltips/overview, Differences from M2].

## Specs

| Part | Plain | Rich | Source |
| :--- | :--- | :--- | :--- |
| Container colour | `inverse-surface` | `surface-container` | M3: tooltips/specs |
| Text colour | `inverse-on-surface` | supporting text and subhead `on-surface-variant`; text button `primary` | M3: tooltips/specs |
| Height | 24dp | by content | M3: tooltips/specs |
| Padding | 8dp (4dp above and below) | 12dp above, 8dp below, 16dp at the sides | M3: tooltips/specs; `docs/m3-tokens/md.comp.plain-tooltip.json` |
| Shape | `md.sys.shape.corner.extra-small` (4dp) | `md.sys.shape.corner.medium` (12dp) | `docs/m3-tokens/md.comp.plain-tooltip.json`, `md.comp.rich-tooltip.json` |
| Type | `body-small` | subhead `title-small`; text `body-medium`; action `label-large` | same files |
| Width | up to 320dp | by content | `docs/m3-tokens/md.comp.plain-tooltip.json` |
| Elevation | none | level 2 | `docs/m3-tokens/md.comp.rich-tooltip.json` |

- Rich configurations run from subhead, text and two buttons down to the supporting text alone [M3: tooltips/specs].
- Distance: plain 4dp from an element with a boundary, 8dp from one without; rich tooltips move in 8dp steps [M3: tooltips/guidelines, Placement].
- CMS parts: `Tooltip` in `theme/ui/Tooltip.tsx` (`@theme/ui/Tooltip`; `SiteTooltip` in `src/themeUi.ts`) and `tooltipClass(rich)` for Astro markup. Props: `text` (plain), `subhead`, `supportingText`, `action` (rich; `label` plus the attributes of its text button), `open`, `className`, `children` (one element, which gets `aria-describedby`).
- Classes (`theme/styles/ui/tooltip.css`): `mo-tooltip__anchor` (carries `data-tooltip`), `mo-tooltip` with `mo-is-plain` or `mo-is-rich`, `mo-tooltip__subhead`, `mo-tooltip__supporting-text`, `mo-tooltip__actions`, `mo-tooltip__action`. The editor's own plain tooltip is `mo-editor-tooltip` (`src/editor.css`).
- Tokens: `--mo-comp-plain-tooltip-container-color`, `-supporting-text-color`, `-container-shape`; `--mo-comp-rich-tooltip-supporting-text-color`, `-subhead-color`, `-container-shape`; `--mo-comp-tooltip-rich-line`. Material declares them in `theme/styles/tokens/material/comp/tooltip.css`. The stylesheet also reads `--mo-comp-tooltip-gap`, `-plain-max-width`, `-plain-padding`, `-rich-surface`, `-rich-max-width`, `-rich-shadow`.
- The look is placed by CSS anchor positioning: plain over its anchor in the middle, rich over it from its start, both under it when there is no room above, and always 0.5rem inside the window. `theme/ui/tooltip.script.ts` shows it (`data-tooltip-open`) after 500 ms of hover, at once on keyboard focus, hides it 150 ms after the pointer or focus leaves, on a press and on Escape, and does nothing on touch.
- M3's text omits the motion and the hover delay; the text does not print type sizes, which are M3's token values in the two JSON files above.

## Guidelines

- Give every icon-only button a plain tooltip with its accessibility label, the same words [M3: tooltips/guidelines, Plain tooltips]. In the editor `IconButton`, `IconLink` and `ToolbarButton` (`src/ui.tsx`) do it from their `label`; never write a tooltip by hand [skill `developer`, *The hard rule*].
- Show one tooltip at a time: a new one closes any other [M3: tooltips/guidelines, Behavior].
- Show a plain tooltip above its parent, and below it in an app bar [M3: tooltips/guidelines, Placement]. The editor's `useTooltip` places its tooltip under the element and over it when there is no room.
- A rich tooltip's subhead is brief, one line and `on-surface-variant`; use it when the tooltip appears by itself [M3: tooltips/guidelines; `docs/material-deviations.md`, *Where Material 3 is silent*]. Its action is a text button, as M3 prints it [owner, 27 Nov 2026 (TB4, TB5, TB8, TB9 removed): "buttons follow Material 3"].
- A persistent rich tooltip (on click, or on page load for a new feature) is never put on an icon button [M3: tooltips/guidelines, Behavior].
- On a phone the element's name is read out instead of a tooltip, so a plain tooltip does not appear on touch [`src/ui.tsx` `useTooltip`].
- The editor's tooltip is a popover (`popover="manual"`), so it stands in front of an open sheet or dialog [MWG: dialog, native `popover` and `<dialog>`].
- A theme sets the `--mo-comp-plain-tooltip-*` and `--mo-comp-rich-tooltip-*` tokens on `.mo-tooltip`, unlayered. An app puts its tooltips on `@theme/ui/Tooltip` only.

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/tooltips/overview, /specs, /guidelines, /accessibility · MWG: dialog · Every site: gets the same plain and rich tooltips; a theme changes them by setting its tooltip tokens on `.mo-tooltip`.
