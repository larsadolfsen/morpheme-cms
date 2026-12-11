# Snackbar

Snackbars show short updates about app processes at the bottom of the screen.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-snackbar` |
| Tokens | `--mo-comp-snackbar-*` |

## Example

The HTML of the snackbar that confirms a copied link:

```html
<div class="mo-snackbar" role="status">
  <p class="mo-snackbar__text">Link copied</p>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/snackbar/overview):

- A snackbar doesn't interrupt what people are doing.
- A snackbar can disappear by itself or stay until people act on it.

## Where Morpheme uses it

- **Site:** A snackbar says "Link copied" after the share row's copy button.
- **Editor:** Snackbars show short messages in the text editor.

## Markup

A snackbar is a live region with the `status` role, so a screen reader reads it without moving the focus. A snackbar about an error has the `alert` role:

```html
<div class="mo-snackbar" role="status">
  <p class="mo-snackbar__text">Page published</p>
  <button type="button" class="mo-button mo-is-text">View</button>
</div>
```

## Tokens

To change the snackbar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.snackbar.json`.

```css
:root {
  --mo-comp-snackbar-container-color: var(--mo-sys-color-inverse-surface);
  --mo-comp-snackbar-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-snackbar-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-snackbar-container-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-snackbar-with-single-line-container-height: 48px;
  --mo-comp-snackbar-with-two-lines-container-height: 68px;
  --mo-comp-snackbar-action-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-snackbar-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-snackbar-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-snackbar-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-snackbar-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-snackbar-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-size: 24px;
  --mo-comp-snackbar-supporting-text-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-supporting-text-font: var(--mo-sys-typescale-body-medium-font);
  --mo-comp-snackbar-supporting-text-line-height: var(--mo-sys-typescale-body-medium-line-height);
  --mo-comp-snackbar-supporting-text-size: var(--mo-sys-typescale-body-medium-size);
  --mo-comp-snackbar-supporting-text-tracking: var(--mo-sys-typescale-body-medium-tracking);
  --mo-comp-snackbar-supporting-text-weight: var(--mo-sys-typescale-body-medium-weight);
  --mo-comp-snackbar-action-hover-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-snackbar-icon-hover-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-focus-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-snackbar-icon-focus-icon-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-action-pressed-label-text-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-color: var(--mo-sys-color-inverse-primary);
  --mo-comp-snackbar-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-state-layer-color: var(--mo-sys-color-inverse-on-surface);
  --mo-comp-snackbar-icon-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-snackbar-icon-pressed-icon-color: var(--mo-sys-color-inverse-on-surface);
}
```

## Accessibility

- A screen reader reads the snackbar's text when it appears, without moving the focus.
- A snackbar with an action stays until it's dismissed or the action is used, so there's time to reach it. Escape dismisses a focused snackbar.
- The site's snackbar gives enough time to read its links before it closes.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every snackbar action.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/snackbar/overview), [Specs](https://m3.material.io/components/snackbar/specs), [Guidelines](https://m3.material.io/components/snackbar/guidelines), and [Accessibility](https://m3.material.io/components/snackbar/accessibility) of snackbars in Material 3

## Notes

- The site shows its snackbar with `theme/ui/snackbar.script.ts` (`theme/layouts/PageLayout.astro`).
