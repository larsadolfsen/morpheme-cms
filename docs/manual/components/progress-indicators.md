# Progress indicators

A progress indicator shows the status of a process that takes a while. The CMS has two parts, `LinearProgressIndicator` and `CircularProgressIndicator`, drawn as M3 Expressive prints them (flat or wavy, default or thick track).

## Overview

- Use one for a process such as loading an app, submitting a form or saving. For a group of items that load together, show one indicator for the group, not one per item [M3: progress-indicators/guidelines, Usage].
- Match the indicator to the wait: under 200ms none, 200ms to 5s a loading indicator ([loading-indicator.md](loading-indicator.md)), over 5s a progress indicator. For a very long wait, let people leave the page while it finishes [M3: progress-indicators/guidelines, Usage].
- Determinate when the progress and the wait are known: it must show the real progress. Indeterminate when they are not: the active indicator grows and shrinks along a fixed track. When more is learnt, change an indeterminate indicator into a determinate one [M3: progress-indicators/guidelines, Usage].
- Use the same variant for the same process everywhere in the product [M3: progress-indicators/guidelines, Usage].
- Linear sits on the edge of a container (the top of a page, the edge of a card that loads) or in its middle. Circular is centred in the element that loads [M3: progress-indicators/guidelines, Placement].
- Wavy suits longer processes and an expressive tone; flat is the default. A wave raises the overall height, and at very small sizes it is hard to see [M3: progress-indicators/guidelines, Anatomy].

## Specs

| Attribute | Linear | Circular |
| :--- | :--- | :--- |
| Height or size, default | 4dp high | 40dp |
| Height or size, wavy | 10dp high | 48dp |
| Height or size, thick | 8dp high (wavy 14dp) | 52dp |
| Thickness, default | 4dp | 4dp |
| Thickness, thick | 8dp | 8dp |
| Wave amplitude | 3dp | 1.6dp |
| Wavelength | 40dp (indeterminate 20dp) | 15dp |
| Gap between active indicator and track | 4dp | 4dp default, 4dp thick |
| Stop indicator | 4dp circle, determinate only | none |

Colours: active indicator primary, track secondary container, stop indicator primary; all shapes full. Circular indicators range from 24dp to 240dp; a linear one is never placed in an element under 40dp and keeps at least 4dp at each end [M3: progress-indicators/specs, Configurations, Color and Measurements; progress-indicators/guidelines, Responsive layout; tokens `md.comp.progress-indicator.*` in `docs/m3-tokens/`]. The thick sizes are M3's sample measurements. The stop indicator is required if the track has under 3:1 contrast with its container or the surface behind it [M3: progress-indicators/guidelines, Stop indicator].

- Class names: `mo-linear-progress-indicator` with `__active`, `__track`, `__stop` and `__wave`; `mo-circular-progress-indicator` with `__track` and `__active`; on either, `__indeterminate`, `__thick` and `__wavy` (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-progress-indicator-linear-active-indicator-thickness`, `--mo-comp-progress-indicator-linear-stop-indicator-size`, `--mo-comp-progress-indicator-track-shape`, declared in `theme/styles/tokens/material/comp/progress-indicator.css`, read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7]. The determinate value is `--mo-comp-progress-indicator-progress` (0 to 1) on the element.
- Props (`theme/ui/ProgressIndicator.tsx`): `value` (0 to 1, determinate; omit it for indeterminate), `label` (required), `shape` (`flat` default, `wavy`), `thick`. `linearProgressIndicatorClass()` and `circularProgressIndicatorClass()` give the classes to Astro markup.

## Guidelines

- Use `LinearProgressIndicator` and `CircularProgressIndicator` from `@theme/ui/ProgressIndicator` on the site and `SiteLinearProgressIndicator` and `SiteCircularProgressIndicator` from `src/themeUi.ts` in the editor. Never draw a bar or ring of your own [skill `developer`, *The hard rule*].
- The editor's publish status shows a linear indicator, indeterminate until the site is live, then full; the editor's score rings are determinate circular indicators [code: `src/BuildProgress.tsx`, `src/ui.tsx` `ScoreRing`; M3: progress-indicators/guidelines, "change from indeterminate to determinate"].
- Name the process and what it affects with `label`: "Loading news article", "Uploading image". A determinate part sets `aria-valuenow` in percent [M3: progress-indicators/accessibility, Labeling elements; code: `theme/ui/ProgressIndicator.tsx`].
- Inside a button, use the circular indicator in the label's colour with no track, and the flat shape in a very small button [M3: progress-indicators/guidelines, Progress indicators in buttons; progress-indicators/accessibility]. A busy `Button` does this with the loading indicator: [buttons.md](buttons.md).
- When loading more items into a page, put the circular indicator in the empty space where they will appear, and use the loading indicator if the wait is short [M3: progress-indicators/guidelines, Placement].
- Mirror a linear indicator in a right-to-left language; a circular one needs no mirror [M3: progress-indicators/guidelines, Right-to-left languages].
- Keep 3:1 contrast between the active indicator and its surface; remove the stop indicator only when the track keeps 3:1 with every surface next to it [M3: progress-indicators/accessibility, Interaction & style].
- With reduced motion the indeterminate indicators move slowly, the wave stands still and a changed value shows at once [code: `theme/styles/ui/reduced-motion.css`; MWG: progress-ring, which sets a transition of 0s unless the person has no motion preference].
- Build a progress indicator on the native `<progress>` element, named with `aria-label` or a label; set `value` for a determinate one and omit it for an indeterminate one; give a ring centre text that repeats the value `aria-hidden` and the same text in `aria-valuetext`; in forced-colors mode opt the indicator out of colour adjustment and draw it with system colours [MWG: progress, progress-ring].
- A theme sets the part's M3 tokens on `.mo-linear-progress-indicator` and `.mo-circular-progress-indicator`, unlayered, and may replace the part with its own `ui/ProgressIndicator.tsx`. An app draws them with `@theme/ui/ProgressIndicator` only [token pattern rule 8; skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/progress-indicators/overview, /specs, /guidelines, /accessibility · MWG: progress, progress-ring, spinner · Every site: gets the same linear and circular indicators, flat or wavy, from the same tokens; a theme sets their M3 tokens, and an app passes `value`, `label`, `shape` and `thick`.
