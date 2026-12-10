# Bottom sheets

A bottom sheet holds additional or secondary content that slides up from the bottom of the screen. The CMS's parts are `BottomSheet` (the theme's, standard or modal) and, in the editor, `BottomSheet` and `ActionSheet` in `src/ui.tsx`.

## Overview

- Use a bottom sheet in the compact and medium breakpoints, for content that is additional or secondary [M3: bottom-sheets/overview].
- A standard bottom sheet lives beside the main UI and leaves it usable. A modal bottom sheet works like a dialog, with a scrim, and is for mobile apps only [M3: bottom-sheets/guidelines, Anatomy].
- On the expanded breakpoint a side sheet replaces the bottom sheet ([side-sheets.md](side-sheets.md)) [M3: bottom-sheets/guidelines, Layout].
- Dialogs are only for short messages, not for settings, so a form or a choice list opens in a sheet [owner, 15 Nov 2026: "Dialogs are only for short messages, not for settings."].
- M3 prints no Expressive variant of the bottom sheet, so baseline M3 applies. Compared with M2 it has a 28dp top corner radius, a 640dp maximum width and an optional drag handle with a 48dp target [M3: bottom-sheets/overview, Differences from M2].

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container colour | `surface-container-low` | M3: bottom-sheets/specs |
| Drag handle colour | `on-surface-variant` (opacity 0.4, 32dp wide, 4dp high) | M3: bottom-sheets/specs; `docs/m3-tokens/md.comp.sheet.bottom.json` |
| Scrim | `scrim` (modal only) | M3: bottom-sheets/specs |
| Drag handle | centred; 22dp padding above and below | M3: bottom-sheets/specs |
| Top margin | 72dp; when the window is wider than 640dp, 56dp, and 56dp at the start and end | M3: bottom-sheets/specs |
| Width | full width up to a maximum of 640dp (can be overridden); height variable | M3: bottom-sheets/specs, /guidelines |
| Shape and elevation | extra-large corners at the top (28dp); level 1 | `docs/m3-tokens/md.comp.sheet.bottom.json` |
| Modal height | starts at no more than 50% of the screen's height | M3: bottom-sheets/guidelines, Modal |

- CMS parts: `BottomSheet` in `theme/ui/BottomSheet.tsx` (`@theme/ui/BottomSheet`; the editor's re-exports start with `Site`, `src/themeUi.ts`), `bottomSheet`, `standardBottomSheet`, `followKeyboard` in `theme/ui/bottomSheetControl.ts`, `theme/ui/modalSheetSize.ts`, and the stop list `defaultStates` in `lib/sheet-stops.mjs`.
- Props: `kind` (`modal` default, or `standard`), `wide` (what it becomes from the medium breakpoint: `side-sheet`, `sheet`, or for a modal one `dialog`), `startAt` (`half` or `full`, modal only), `state` and `states` (`collapsed`, `half-expanded`, `expanded`, `hidden`), `headline`, `label`, `supportingText`, `closeLabel`, `resizeLabel`, `collapseLabel`, `dragHandle`, `dragHandleLabel`, `peek`, `footer`, `height`, `liftAboveKeyboard`. A standard sheet is named by its `headline` or its `label`.
- Classes (`theme/styles/ui/bottom-sheet.css`): `mo-sheet`, `mo-sheet__container`, `mo-is-bottom`, `mo-sheet__standard`, `mo-sheet__drag-handle`, `mo-sheet__header`, `mo-sheet__headline`, `mo-sheet__supporting-text`, `mo-sheet__actions`, `mo-sheet__peek`, `mo-sheet__content`, `mo-sheet__footer`, `mo-sheet__fit`, `mo-sheet__full`.
- Tokens: `--mo-comp-sheet-bottom-docked-container-shape`, `--mo-comp-sheet-bottom-scrim` and `--mo-comp-sheet-bottom-docked-drag-handle-color` (declared in `theme/styles/tokens/material/comp/bottom-sheet.css`); `--mo-comp-bottom-sheet-keyboard-inset` and `-visual-height` (set by the sheet's script). The stylesheet also reads `--mo-comp-bottom-sheet-surface`, `-shadow`, `-handle-focus`, `-max-width`, `-top-gap` and `-margin-wide`.
- The sheet slides on the y axis with no fade; the scrim fades; reduced motion fades only [0.19.9 plan, batch 4; M3: transition patterns, Enter and exit].
- M3's text omits the elevation, the handle's size and opacity, and the focus indicator (3dp thick, `secondary`); they are M3's token values as declared in `docs/m3-tokens/md.comp.sheet.bottom.json`. The measurement pictures are not in the text.

## Guidelines

- Use a standard sheet for content that stays beside the page and can be resized, and a modal sheet for a choice or a form that blocks the page until it is done [M3: bottom-sheets/guidelines, Anatomy].
- Let a person leave a modal sheet by tapping an item, tapping the scrim, swiping down, or a close button; a full-screen modal sheet shows a close button. A tap on the scrim always closes it [M3: bottom-sheets/guidelines, Behavior].
- A sheet with preset heights cycles through them and closes without dragging. Without a drag handle, add a single-pointer way to change the height: `resizeLabel` adds the button, `collapseLabel` the one that returns the sheet to its lowest stop [M3: bottom-sheets/guidelines, Behavior].
- Scroll the content inside the sheet when it is taller than the sheet [M3: bottom-sheets/guidelines, Behavior].
- Use the editor's `BottomSheet` (`src/ui.tsx`) for a sheet of choices or fields: a `<dialog>` opened with `showModal()` and filled with `SheetTitle`, `SheetBody`, `SheetList` or `SheetActions`. `full` makes it as high as the screen; `panel` makes it the theme's modal side sheet at the window's end edge. Every editor sheet follows the on-screen keyboard through `followKeyboard` [MWG: dialog].
- Use `ActionSheet` (`label`, `className`, `children`) for the Save row of a form on a phone: the theme's standard bottom sheet fixed in its one state, with no drag handle or header, named by `label`, above the on-screen keyboard. From the medium breakpoint it stays a bottom sheet (`wide="sheet"`), between the navigation rail and the panels [`docs/material-deviations.md`, EB1 and B1; skill `developer`, section 4].
- A sheet's content padding is the grid margin, 16dp on compact and 24dp from medium; M3 prints no padding for what is in a sheet [`docs/material-deviations.md`, *Where Material 3 is silent*].
- Never write a sheet's markup or CSS yourself; use the editor's `BottomSheet` and `ActionSheet` and the theme's `BottomSheet` [skill `developer`, *The hard rule*].
- A theme sets the `--mo-comp-sheet-bottom-*` tokens on `.mo-sheet`, unlayered. An app uses `@theme/ui/BottomSheet` only (`docs/app-contract.md`).

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/bottom-sheets/overview, /specs, /guidelines, /accessibility · MWG: dialog · Every site: gets the same sheets and `ActionSheet`; a theme changes them by setting its sheet tokens, and an app gets `BottomSheet` from the theme.
