# Loading indicator

A loading indicator shows that something short is on its way. The CMS's part is `LoadingIndicator`, M3 Expressive's shape that turns and morphs, by itself or in a round container.

## Overview

- M3 Expressive only: there is no baseline loading indicator. It replaces most uses of the indeterminate circular progress indicator [M3: loading-indicator/overview, M3 Expressive update; skill `material-3`, rule 4].
- It always reflects an ongoing process and is never decoration [M3: loading-indicator/overview].
- It fits waits between 200ms and 5s and processes whose progress cannot be measured. Under 200ms show nothing; over 5s use a progress indicator: [progress-indicators.md](progress-indicators.md) [M3: loading-indicator/guidelines, Usage].
- It never changes into a determinate progress indicator. A process that can become determinate starts as an indeterminate progress indicator [M3: loading-indicator/guidelines, Usage].
- Two configurations: default (on a surface) and contained (in a round container) [M3: loading-indicator/specs, Configurations].
- Pull-to-refresh uses it on Jetpack Compose only. The CMS has no pull-to-refresh [M3: loading-indicator/guidelines, Behavior].

## Specs

| Attribute | Value |
| :--- | :--- |
| Container | 48dp by 48dp, shape full |
| Active indicator | 38dp |
| Allowed size | 24dp to 240dp; 48dp is the default |
| Active indicator colour, default | primary |
| Active indicator colour, contained | on primary container |
| Container colour, contained | primary container |

[M3: loading-indicator/specs, Color and tokens `md.comp.loading-indicator.*` in `docs/m3-tokens/`; loading-indicator/guidelines, Responsive layout.] The active indicator is a looping morph through seven Material shapes; the container is optional [M3: loading-indicator/guidelines, Anatomy]. The ratio of container to indicator stays the same when the size changes.

- Class names: `mo-loading-indicator` with its inner `mo-loading-indicator__shape`, and `mo-loading-indicator__contained` for the round container (`docs/class-names.md`).
- Tokens: M3's names with the prefix, `--mo-comp-loading-indicator-active-indicator-size` (the container's width and height), `--mo-comp-loading-indicator-shape-size` (the active indicator), `--mo-comp-loading-indicator-active-indicator-color`, `--mo-comp-loading-indicator-duration`, read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7].
- Props (`theme/ui/LoadingIndicator.tsx`): `label` (required: what is loading), `contained`; other attributes go on the element. `loadingIndicatorClass(contained)` gives the classes to Astro markup. The shapes are the soft burst, 9-sided cookie, pentagon, pill, sunny, 4-sided cookie and oval [code: `theme/styles/ui/loading-indicator.css`].

## Guidelines

- Use `LoadingIndicator` from `@theme/ui/LoadingIndicator` on the site and `SiteLoadingIndicator` from `src/themeUi.ts` in the editor. The editor's `LoadingIndicator` in `src/ui.tsx` is that part at 24dp before a line of text (`Saving`, `Loading the versions`) [code: `src/ui.tsx`, `src/editor.css`]. Never draw a spinner of your own [skill `developer`, *The hard rule*].
- Centre it in the page or container that loads. When more items load into content that is already there, centre it in the empty space where they will appear, never over existing content [M3: loading-indicator/guidelines, Placement].
- Use `contained` when it stands over other content; leave it off directly on a surface [M3: loading-indicator/guidelines, Container].
- A busy button or icon button shows it in the label's colour, with no track, after the first 200ms of the wait (`--mo-comp-button-busy-delay`); a shorter wait shows nothing [code: `theme/ui/Button.tsx`, `IconButton.tsx`, `BusyContent.tsx`; M3: loading-indicator/guidelines, Placement "in buttons"; progress-indicators/guidelines, Progress indicators in buttons]. Do not put one on every button of a list.
- Name what is loading with `label` ("Loading news article", "Refreshing page") and give it the progress bar role [M3: loading-indicator/accessibility, Labeling elements]. Where a line of text already says it, the part is hidden from screen readers and the text carries the name [code: `src/ui.tsx`, `LoadingIndicator`].
- Keep 3:1 contrast between the indicator and the surface it stands on [M3: loading-indicator/accessibility, Interaction & style].
- With reduced motion the shape only turns, slowly, and no longer morphs [code: `theme/styles/ui/reduced-motion.css`; MWG: spinner, which asks that a spinner respect `prefers-reduced-motion`].
- Build it as the native `<progress>` element without a `value`, so every browser and screen reader announces it [MWG: spinner].
- A theme sets the part's tokens on `.mo-loading-indicator`, unlayered, and may replace the part with its own `ui/LoadingIndicator.tsx`. An app draws it with `@theme/ui/LoadingIndicator` only [token pattern rule 8; skill `theme`; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/loading-indicator/overview, /specs, /guidelines, /accessibility · MWG: spinner · Every site: gets the same indicator, 48dp with a 38dp shape, from the same tokens; a theme changes its size and colour by setting the M3 tokens on `.mo-loading-indicator`, and an app passes `label` and `contained`.
