# Snackbar

A snackbar is a short message at the bottom of the screen about a process, which may carry one action. The CMS's part is `Snackbar` (the theme's), and the editor shows its messages with `snackbar()` from `lib/snackbar.ts`.

## Overview

- A snackbar shows a short message about a process and does not interrupt what the person is doing [M3: snackbar/overview "Snackbars provide short updates about app processes at the bottom of the screen"; /guidelines].
- It appears at the bottom, in front of the main content, never in front of navigation or a FAB: it goes above a FAB [M3: snackbar/guidelines, Placement].
- M3 prints no Expressive variant of the snackbar, so baseline M3 applies (order of priority, level 2) [CLAUDE.md, *The order of priority*; M3: snackbar/overview].
- M3's text for the Accessibility tab of the snackbar is empty in the text read for this page; only the guidelines' "Accessibility requirements for web" apply [M3: snackbar/guidelines].

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Colour roles | container `inverse-surface`; supporting text and icon `inverse-on-surface`; action `inverse-primary` | M3: snackbar/specs |
| Configurations | single line; single line with action; two lines; two lines with action; two lines with a longer action (the action on its own line) | M3: snackbar/specs |
| Container | single line 48dp high, two lines 68dp, shape `md.sys.shape.corner.extra-small` (4dp), elevation level 3, opaque | `docs/m3-tokens/md.comp.snackbar.json`; M3: snackbar/guidelines "Container" |
| Supporting text | `body-medium` | `docs/m3-tokens/md.comp.snackbar.json` |
| Action label | `label-large`, `inverse-primary`, hover, focus and pressed state layers at 0.08, 0.10 and 0.10 | `docs/m3-tokens/md.comp.snackbar.json` |
| Compact width | grows from 48 to 64dp; fixed distance from the leading, trailing and bottom edges | M3: snackbar/guidelines, Layout |
| Medium and expanded | scales horizontally, 40 to 60 characters; left- or centre-aligned, the same everywhere; never flush to one edge; never side by side | M3: snackbar/guidelines, Layout |

- CMS parts: `Snackbar` in `theme/ui/Snackbar.tsx` (`@theme/ui/Snackbar`; the editor's re-export is `SiteSnackbar`, `src/themeUi.ts`) with `snackbarClass(longerAction)` for Astro markup. Props: `text`, `links`, `action` (`label` plus the attributes of its button), `longerAction`, `closeLabel`, `error`, `className`.
- Classes (`theme/styles/ui/snackbar.css`): `mo-snackbar`, `mo-snackbar__supporting-text`, `mo-snackbar__link`, `mo-snackbar__actions`, `mo-snackbar__action` (a text `Button`), `mo-snackbar__close` (a standard `IconButton`), `mo-is-longer-action`, and `mo-snackbar__stack` (where messages stand), `mo-is-leaving` (the exit).
- Tokens: `--mo-comp-snackbar-container-shape`, `-container-color`, `-supporting-text-color`, `-padding-block`, `-padding-inline`, `-max-width`, `-font-size`, `-line-height`, `-link-weight`, `-shadow`, `-backdrop`, `-action-label-text-color`, `-action-hover`, `-close-text`, `-close-size`. Material declares the shape (extra-small), colours, `-padding-block`, `-backdrop: none` and the action's colours in `theme/styles/tokens/material/comp/snackbar.css`.
- Inside a snackbar the buttons take the snackbar's colours (`theme/styles/tokens/ui/comp/button.css`, `icon-button.css`) and density stays at Medium [M3: density, "Don't increase the density in components that alert a person of changes, such as snackbars or dialogs", via `theme/styles/ui/snackbar.css`].
- Enter and exit: a message rises 1rem from the bottom edge and fades in on the fast spring, and leaves the way it came; reduced motion keeps the fade only [0.19.9 plan, batch 5; M3: transition patterns, Enter and exit].
- M3's text omits the container's elevation value and the type sizes; they are M3's token values as declared in `docs/m3-tokens/md.comp.snackbar.json`, and the measurement pictures are not in the text.

## Guidelines

- Show one snackbar at a time. A snackbar with updated information may replace an outdated one at once; otherwise consecutive snackbars wait for each other and are never stacked [M3: snackbar/guidelines, Behavior].
- Keep the text to one line when possible and two at most on a phone. Avoid icons, styled text and inline links [M3: snackbar/guidelines, Anatomy].
- Give a snackbar at most one action. "Undo" is an action; a "Dismiss" or close button is optional [M3: snackbar/guidelines].
- The action is a text button, not filled or elevated, with a label colour that differs from the text [M3: snackbar/guidelines, Container; owner, 27 Nov 2026 (TB4, TB5, TB8, TB9 removed): "buttons follow Material 3"]. A long action goes on its own line (`longerAction`).
- A snackbar with an action stays until it is acted on or dismissed. On the web an auto-dismissing snackbar needs inline feedback near the action, or an action, so that it does not disappear unseen [M3: snackbar/guidelines, Accessibility requirements for web].
- Do not let a snackbar fully cover a focused element, and do not animate other components (a FAB) with it [M3: snackbar/guidelines].
- Use `snackbar({ text, error })` from `lib/snackbar.ts` for the editor's messages. A message about something going on ends in `…` and stays until the next message replaces it. Any other message goes by itself after 5 s (an error after 8 s), not while a pointer or focus is on it; a tap or a swipe to the side takes it away. Each message is said by the one announcer in `lib/announce.ts`, once.
- A snackbar's stack is a popover, so it stands in front of an open sheet or dialog. Above a phone's save bar, the editor's FAB and the open sidebar it moves up (`src/editor.css`).
- On the site, draw the snackbar with `Snackbar` in a `<template data-snackbar>` (`data-ms` for how long it stays); `theme/ui/snackbar.script.ts` shows it with `snackbar()`.
- A theme sets the `--mo-comp-snackbar-*` tokens on `.mo-snackbar`, unlayered. An app uses `@theme/ui/Snackbar` and `lib/snackbar` only (`docs/app-contract.md`).

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/snackbar/overview, /specs, /guidelines (the accessibility text is empty) · MWG: none read · Every site: gets the same part and `snackbar()`; a theme changes it by setting its `--mo-comp-snackbar-*` tokens on `.mo-snackbar`.
