# Dialogs

A dialog is a modal window in front of the page that gives critical information or asks for a decision. The CMS's part is `Dialog`, in two kinds: the basic dialog, and the full-screen dialog that is a basic dialog from 600dp.

## Overview

- A dialog is "a modal window that appears in front of app content to provide critical information or ask for a decision". It disables the page and stays until confirmed, dismissed or a required action is taken [M3: dialogs/guidelines, Usage].
- Dialogs interrupt on purpose, so use them sparingly. For low or medium importance use a snackbar or a menu [M3: dialogs/guidelines, Usage and Similar components].
- A dialog holds a short message, a confirmation or a single short choice. Settings or a form with several controls are the theme's side sheet from 600dp and a page below it [owner, 15 Nov 2026: "Dialogs are only for short messages, not for settings."; `docs/material-deviations.md` B3].
- Basic dialog: alerts, quick selection, confirmation, and the container of a date or time picker. Full-screen dialog: a series of tasks, keyboard input or unsaved changes, on a compact window only; from 600dp use the basic dialog [M3: dialogs/guidelines, Basic dialog and Full-screen dialog].
- A dialog is a native `<dialog>` opened with `showModal()`, so the browser gives the inert page, focus containment, top layer, `::backdrop`, `Esc` and focus return. Add no `role="dialog"`, `aria-modal`, focus trap or `Esc` handler [MWG: dialog].
- Pickers: [date-pickers.md](date-pickers.md), [time-pickers.md](time-pickers.md). Text buttons: [buttons.md](buttons.md).

## Specs

| Part | Basic dialog | Full-screen dialog |
| :--- | :--- | :--- |
| Container shape | 28dp corners | 0dp |
| Width | min 280dp, max 560dp | container width, max 560dp |
| Height | dynamic | dynamic |
| Padding | 24dp on every side | 24dp top, left and right |
| Icon | 24dp, optional, centred over the headline | close icon 24dp in the header |
| Header | none | 56dp, headline start-aligned |
| Divider | 1dp, optional | 1dp, optional |
| Between title and body / icon and title / body and actions | 16dp / 16dp / 24dp | 8dp between elements |
| Between buttons | 8dp | 8dp |

[M3: dialogs/specs, Basic dialog measurements and Full-screen dialog measurements; tokens `md.comp.dialog.*`, `md.comp.full-screen-dialog.*` in `docs/m3-tokens/`.]

- Colour: container surface container high, icon secondary, headline on surface, supporting text on surface variant, button labels primary, scrim from the scrim role. A full-screen dialog's container and header are surface [M3: dialogs/specs, colour roles; `md.comp.full-screen-dialog`].
- Elevation: level 3 for a basic dialog [`md.comp.dialog.container.elevation`].
- Density: a dialog and every part in it stay at the default density at every step [M3: foundations/layout/grids-spacing/density "Don't increase the density in components that alert a person of changes, such as snackbars or dialogs"; PM, 21 Nov 2026, in `theme/styles/ui/dialog.css`].
- Position: centred over the scrim by default; on larger windows it may be placed elsewhere with a 56dp margin to the edges [M3: dialogs/guidelines, Adaptive design]. A full-screen dialog fills the window below 600dp and is the basic dialog from 600dp, with the same markup and the header's Save moving to the actions [M3: dialogs/guidelines, Full-screen dialog, "compact breakpoints only"].
- Class names: `mo-dialog` (the container), `mo-is-basic` (with parts), `mo-is-full-screen`, `mo-has-icon`; `mo-is-modal` on the `<dialog>`; parts `mo-dialog__icon`, `-headline`, `-supporting-text`, `-content`, `-divider`, `-actions`, and for the full-screen kind `-header`, `-close`, `-dismiss`, `-action` (`docs/class-names.md`).
- Tokens (`theme/styles/tokens/material/comp/dialog.css`, `full-screen-dialog.css`): `--mo-comp-dialog-container-shape`, `--mo-comp-dialog-line`, `--mo-comp-dialog-scrim`, and M3's `--mo-comp-full-screen-dialog-container-*` and `-header-*`. A theme sets them once; none is read with a fallback [token pattern rules 3 to 7].
- Props (`theme/ui/Dialog.tsx`): `kind` (`basic` default, `full-screen`), `icon`, `headline` and `headlineId`, `supportingText`, `children` (what else it shows, scrolling when long), `divider`, `actions`; for the full-screen kind `closeLabel`, `action` (the confirming text button) and `dismiss` (the dismissing one, shown from 600dp). With only `children` it is the container alone (a pop-up's box, the pickers). `dialog(el)` from `theme/ui/dialogControl.ts` gives a `<dialog>` `open()` and `close()`; `dialogClassOf()` gives the classes to Astro markup.

## Guidelines

- On the site and in apps use `Dialog` from `@theme/ui/Dialog`; in the editor use `Dialog` from `src/ui.tsx` and the questions `ask()` and `choose()` from `src/ask.tsx`, which are the editor's one pattern. Never write a dialog's markup or CSS yourself [skill `developer`, *The hard rule*].
- Actions are text buttons, at most two. Two actions are one confirming and one dismissing. A single action is allowed only as an acknowledgement. A third action such as *Learn more* leaves the task unfinished: do not add one [M3: dialogs/guidelines, Buttons; owner, 27 Nov 2026: "buttons follow Material 3"].
- Buttons sit at the trailing edge, the confirming one closest to it and the dismissing one to its left. Stacked buttons put the confirming one on top [M3: dialogs/guidelines, Buttons].
- Dismissive actions are never disabled. A basic dialog's confirming action is disabled until a choice is made. A full-screen dialog's confirming action is never disabled and never opens another dialog unless the action fails [M3: dialogs/guidelines, Buttons and Full-screen dialog, Confirmation].
- A destructive confirming action is a text button with the error role (`tone="error"`) [code: `src/ask.tsx`, `danger`; M3: dialogs/guidelines, Buttons].
- Headline: a brief, clear statement or question. No apology, no alarm (`Warning!`) and no ambiguity (`Are you sure?`). Name the confirming action by what happens next (`Send`, `Delete page`); avoid `Done`, `OK` and `Close` [M3: dialogs/guidelines, Headline and Confirmation; CLAUDE.md, *Word choice*].
- Focus: when a dialog opens, focus lands on its first interactive element; Tab cycles inside it; the close icon is the only navigation in a full-screen dialog's header [M3: dialogs/accessibility, Initial focus; dialogs/guidelines, Navigation; owner, 21 Nov 2026: "focus goes to the first control when the dialog opens", skill `developer`, section 4]. A field to type in takes `autofocus` [MWG: dialog].
- Name every dialog with `aria-labelledby` on its headline, or `aria-label` when it has none [MWG: dialog].
- Closing: `Esc` and the back gesture close a modal. A tap on the scrim closes a basic dialog (`closedby="any"`; the lightbox closes by its button and `Esc` only). A dialog with unsaved changes closes only through a confirming step: when a full-screen or changed dialog is dismissed, a basic dialog asks to discard (`Keep your changes?` with `Discard` and `Keep`, the confirming one last) [M3: dialogs/guidelines, Dismissing; MWG: dialog, Closing; code: `closeChanged()`].
- The page behind does not scroll while a modal is open: `overscroll-behavior: contain` on `dialog:modal` and on `dialog::backdrop`, never `overflow: hidden` on `html` or `body` [MWG: dialog; prevent-page-scroll-under-modal-dialog].
- Errors in a dialog's fields appear inline; a general error such as a failed save appears in a basic dialog when the confirming action fails [M3: dialogs/guidelines, Error messages].
- Do not use a dialog where a snackbar, a menu or a side sheet fits. A dialog whose content is a form with several controls is a side sheet from 600dp [owner, 15 Nov 2026; `docs/material-deviations.md` B3].
- A theme sets the dialog's M3 tokens on `:root` and may replace `ui/Dialog.tsx` with the same props; an app draws dialogs with `@theme/ui/Dialog` only [skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/dialogs/overview, /specs, /guidelines, /accessibility; https://m3.material.io/foundations/layout/grids-spacing/density · MWG: dialog, prevent-page-scroll-under-modal-dialog, light-dismiss-a-dialog · Every site: gets the same two kinds, 28dp corners and 280 to 560dp width from the same tokens; a theme changes the dialog by setting its M3 tokens, and an app gives `headline`, `supportingText` and `actions`, or the container alone.
