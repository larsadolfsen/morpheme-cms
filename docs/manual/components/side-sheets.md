# Side sheets

A side sheet holds secondary content beside the page, such as settings, details or a detail view. The CMS's part is `SideSheet` (the theme's, standard or modal); the editor draws its panes with `SideSheet`, `SectionPane` and the pane host.

## Overview

- A standard side sheet stays visible while people use the main content and shrinks the body area. A modal side sheet sits over the page on a scrim and works like a dialog [M3: side-sheets/overview; /guidelines, Anatomy].
- Use a standard side sheet mostly from the medium to the expanded breakpoint, and a modal one in compact windows [M3: side-sheets/guidelines, Layout].
- A side sheet may hold form controls for settings, and people can move to another region inside it with a back icon [M3: side-sheets/guidelines; /overview "Side sheets can contain a back icon for navigation"].
- Settings and forms with several controls are a standard side sheet from 600dp, never a dialog [owner, 15 Nov 2026: "Dialogs are only for short messages, not for settings."; skill `material-3`, rule 7].
- M3 prints no Expressive variant of the side sheet, so baseline M3 applies. Compared with M2 it supports a left side sheet in RTL and gives modal side sheets a 16dp corner [M3: side-sheets/overview, Differences from M2].

## Specs

| Part | Standard | Modal | Source |
| :--- | :--- | :--- | :--- |
| Container colour | `surface` | `surface-container-low` | M3: side-sheets/specs |
| Headline and close icon | `on-surface-variant` | `on-surface-variant` | M3: side-sheets/specs |
| Divider | `outline-variant` | none printed | M3: side-sheets/specs |
| Padding at the start and end | 24dp (16dp at the start with a back icon, modal) | same | M3: side-sheets/specs |
| Padding between the top elements | 12dp | 12dp | M3: side-sheets/specs |
| Bottom actions | 72dp high, 16dp above, 24dp below, aligned to the start | same | M3: side-sheets/specs |
| Width | at most 400dp | at most 400dp | M3: side-sheets/specs |
| Margin when detached | 16dp | 16dp | M3: side-sheets/specs |
| Shape and elevation | no rounding, level 0 | large corners (16dp) at the start, level 1 | `docs/m3-tokens/md.comp.sheet.side.json` |

- Parts of the anatomy: the container (the only required part), a back icon button, a close icon button ("highly recommended"), the headline, action buttons, a divider and, when modal, the scrim [M3: side-sheets/guidelines, Anatomy].
- CMS parts: `SideSheet` in `theme/ui/SideSheet.tsx` (`@theme/ui/SideSheet`; `SiteSideSheet` in `src/themeUi.ts`), `sideSheet`, `standardSideSheet` and `left` in `theme/ui/sideSheetControl.ts`, and `theme/ui/sideSheet.script.ts`. Props: `kind` (`standard` or `modal`), `headline`, `headlineId`, `id`, `hidden`, `closeLabel`, `onClose`, `backLabel`, `onBack`, `actions`, `className`, `children`.
- A standard side sheet is an `<aside>` named by its headline. A modal one is a `<dialog>` with `sideSheetClass`, opened by `sideSheet()`, which also closes it and slides it in. A button with `data-side-sheet-open="<id>"` shows a standard sheet that has an `id`.
- Classes (`theme/styles/ui/side-sheet.css`): `mo-sheet`, `mo-is-side`, `mo-sheet__container`, `mo-sheet__standard`, `mo-sheet__modal`, `mo-sheet__header`, `mo-sheet__headline`, `mo-sheet__content`, `mo-sheet__actions`.
- Tokens: `--mo-comp-sheet-side-icon-inset` (`theme/styles/tokens/ui/comp/side-sheet.css`), `--mo-comp-sheet-side-docked-modal-container-shape` and `--mo-comp-sheet-side-scrim` (`theme/styles/tokens/material/comp/side-sheet.css`). The stylesheet also reads `--mo-comp-side-sheet-width`, `-surface`, `-modal-surface`, `-line`, `-shadow`, `-padding`, `-headline-size`, `-headline-weight` and `-content-top`.
- The sheet slides in from its side and out again; the sheet takes no input while it slides out [0.19.9 plan, batch 4; M3: transition patterns, Enter and exit].
- M3's text omits the type of the headline, the elevation and the state-layer opacities of the action buttons; they are M3's token values as declared in `docs/m3-tokens/md.comp.sheet.side.json` (the headline is `title-large`, the actions' hover, focus and pressed layers 0.08, 0.10 and 0.10). The measurement pictures are not in the text.

## Guidelines

- A side sheet scrolls vertically only, never horizontally [M3: side-sheets/guidelines, Behavior].
- Put a close button in every side sheet [M3: side-sheets/accessibility "a close affordance … is always present"]. Add a back button only for a sheet that shows another region of itself [M3: side-sheets/overview].
- Set the sheet at the end of the window: on the right, and on the left in RTL (`left`) [M3: side-sheets/guidelines, Layout].
- In the editor use `SideSheet` (`src/ui.tsx`) for what is picked in a screen's list or grid (a file in Files): it stays beside the screen on a computer, and the heading takes the focus on open; on close the focus goes back to what had it. Escape closes it unless the key is meant for a dialog or a menu in it.
- In the editor use `SectionPane` for the "on this page" list at the end of a long form, and the pane host (`src/PaneHost.tsx`, `usePane`) for the one pane of the editor: section, block and link settings, an own list's settings, a widget's settings, a redirect, a file's details and a consent record. The pane is the standard side sheet beside the page from 600dp; one opened from inside another shows the back icon [owner, 15 Nov 2026 (B3); `docs/material-deviations.md`, B3].
- A pane that goes slides out first; `close()` takes effect at once and the pane takes no input until its exit has ended (`siteSheetLeft`) [`src/PaneHost.tsx`].
- A side sheet is not a lightbox; a lightbox has its own page ([lightbox.md](lightbox.md)) [`docs/material-deviations.md`, *Where Material 3 is silent*].
- A theme sets the `--mo-comp-sheet-side-*` tokens on `.mo-sheet`, unlayered. An app uses `@theme/ui/SideSheet` only (`docs/app-contract.md`).

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/side-sheets/overview, /specs, /guidelines, /accessibility · MWG: none read · Every site: gets the same side sheet; a theme changes it by setting its sheet tokens, and an app gets `SideSheet` from the theme.
