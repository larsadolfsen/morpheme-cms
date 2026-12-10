# Sliders

A slider chooses a value, or two values, along a track, and the value takes effect while the handle moves. The CMS's part is `Slider` (`theme/ui/Slider.tsx`), built as M3 Expressive's slider (sizes, orientation, inset icon, stops) because the page prints those configurations; M3 lists Web: Expressive as unavailable, so the CMS builds them from M3's slider token sets [M3: sliders/overview, specs; CLAUDE.md, *The order of priority*; owner, 15 Nov 2026: Expressive where a component has it].

## Overview

- Use a slider to pick a value from a range (volume, brightness, an image's zoom) and when the effect must show at once [M3: sliders/guidelines, Usage].
- Variants: standard (from the start; `value`), centered (from the middle, for a range with a default in the middle; `centered`) and range (two handles, a minimum and a maximum; `range`). Avoid a vertical range slider [M3: sliders/guidelines].
- Configurations: size XS (default), S, M, L, XL; horizontal or vertical; stops; value indicator; inset icon [M3: sliders/specs, Configurations].
- Other ways to pick a value: a text field when the value is typed ([text-fields.md](text-fields.md)); radio buttons or a menu when the values are named options ([radio-button.md](radio-button.md)).

## Specs

| Size | Track height | Track shape | Handle height | Inset icon |
| :--- | :--- | :--- | :--- | :--- |
| XS (`xsmall`, default) | 16dp | 8dp | 44dp | none |
| S (`small`) | 24dp | 8dp | 44dp | none |
| M (`medium`) | 40dp | 12dp | 52dp | 24dp |
| L (`large`) | 56dp | 16dp | 68dp | 24dp |
| XL (`xlarge`) | 96dp | 28dp | 108dp | 32dp |

[M3: sliders/specs, Measurements.] Handle width 4dp; value label container 48dp wide and 44dp high.

- Colour roles M3 lists: `inverse-surface`, `inverse-on-surface`, `primary`, `on-primary`, `secondary-container`, `on-secondary-container` [M3: sliders/specs, Color]. As the tokens assign them: active track and handle `primary`, inactive track `secondary-container`, value label `inverse-surface` with `inverse-on-surface`, stop indicators and the inset icon `on-primary` on the active track and `on-secondary-container` on the inactive one; disabled parts are `on-surface` at 0.12 (tracks) and 0.38 (handle) (`docs/m3-tokens/md.comp.slider.json`, `theme/styles/tokens/ui/comp/slider.css`).
- Anatomy: value indicator (optional), stop indicators (optional), active track, handle, inactive track, inset icon (optional) [M3: sliders/specs, Anatomy]. The handle narrows when pressed; the end of the inactive track always has a stop so it keeps 3:1 contrast with the background [M3: sliders/guidelines, Stop indicators; sliders/accessibility, Color contrast].
- Class names: `mo-slider` with `mo-slider__range`, `mo-is-centered`, `mo-is-small`, `mo-is-medium`, `mo-is-large`, `mo-is-xlarge`, `mo-is-vertical`; parts `mo-slider__label`, `mo-slider__control`, `mo-slider__track`, `mo-slider__active-track`, `mo-slider__inactive-track` (`-start`, `-end`), `mo-slider__stop`, `mo-slider__icon`, `mo-slider__input` (a native `<input type="range">` whose thumb is the handle), `mo-slider__value` (`mo-is-value-always` shows it all the time). `sliderClass(range, size, centered, orientation)` gives the classes to Astro markup.
- Tokens: M3's names with the prefix (`--mo-comp-slider-active-track-height`, `-active-track-color`, `-inactive-track-color`, `-handle-width`, `-pressed-handle-width`, `-stop-indicator-size`, `-value-indicator-container-color`, the `-small-`, `-medium-`, `-large-` and `-xlarge-` sets; `docs/m3-tokens/md.comp.slider*.json`), declared on `:where(.mo-slider)` in `theme/styles/tokens/ui/comp/slider.css`, in `@layer components`. A size, a kind or a state only switches the current-value tokens (`--mo-comp-slider-track-thickness`, `-handle-fill`, `-active-track-fill` and others); one rule in `theme/styles/ui/slider.css` paints. Where M3 prints a colour and an opacity (disabled), both are tokens and a mix token holds the mix [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 5; CLAUDE.md, *No backwards compatibility, no fallback*].
- Tokens of the CMS's own (the room a slider takes, the label's space and weight, the length of a vertical slider, the value label's width) are declared in the same file and listed in `scripts/m3-tokens.ours.mjs` [token pattern rule 3].
- Props (`theme/ui/Slider.tsx`): `label` (required; `hideLabel` for screen readers only), `min`, `max`, `step`, `value`, `range` (`[start, end]`) with `handleLabels`, `centered`, `stops` (a stop at each step, up to 50), `size`, `orientation`, `icon` (a Material Symbols name; only on a standard slider of size medium or larger, moved to the inactive track while the active one is too short), `valueLabel` (`true`: over the handle while it moves or has focus; `'always'`), `disabled`, `name`, `onChange(value, handleIndex)`, `className`. The tracks, stops and value labels follow the handles with `slider.script.ts` on the site and `updateSlider` (`sliderUpdate.ts`) in the editor.
- M3's text omits the values of the state opacities, the elevation and the label type; they are M3's token values as declared in the token file above.

## Guidelines

- On the site and in apps use `Slider` from `@theme/ui/Slider`. In the editor use `Slider` from `src/ui.tsx` (`label`, `hideLabel`, `min`, `max`, `step`, `value`, `disabled`, `className`, `onChange`; the crop view's zoom); for another configuration use `SiteSlider` from `src/themeUi.ts`. Never write a range `<input>` or its CSS yourself [skill `developer`, *The hard rule*]. The gallery is *Developer › Parts › UI components* (`src/SelectionParts.tsx`).
- The editor's colour field (shade and hue) and the colour wheel's dots are their own parts with `role="slider"` (`src/ui.tsx`); M3 has no page for them and they are no `Slider` [`docs/material-deviations.md`, *Where Material 3 is silent*: colour and icon pickers, crop handle sizes are no M3 parts].
- Show the full range; the change takes effect at once [M3: sliders/overview "Sliders should present the full range of available values"; "The slider value should take effect immediately"].
- Keep the active and inactive tracks the same size; use XL only where the slider is the most important element on the page [M3: sliders/guidelines, Size].
- Inset icons only on a standard slider of size M or larger; never on a centered or a range slider [M3: sliders/guidelines, Inset icon].
- Use few stops; a handle snaps to the closest stop [M3: sliders/guidelines, Stop indicators].
- A value shown elsewhere makes the indicator unnecessary; a separate text field must follow the slider in the tab order and stay in step with it [M3: sliders/guidelines, Value].
- Keyboard: Tab focuses the handle; the arrow keys change the value by one step, Home and End set the first and last value, Page Up and Page Down move by a larger step, all from the native range input [M3: sliders/accessibility, Keyboard navigation; MWG: forms]. The label is the adjacent text and the role is slider.
- A theme sets the M3 tokens on `.mo-slider`, unlayered, and may replace the part with its own `ui/Slider.tsx`; it never sets a current-value token. The slider has no contexts: its tokens are declared on it, so the value label follows the section it stands in [token pattern rules 4, 6 and 8; skill `theme`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/sliders/overview, /specs, /guidelines, /accessibility · MWG: forms · Every site: gets the same slider, sizes and tokens; a theme changes it by setting its M3 tokens on `.mo-slider`.
