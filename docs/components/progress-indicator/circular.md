# Circular progress indicator

A circular progress indicator shows progress as a ring that fills clockwise

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-progress-indicator` `mo-is-circular` |
| Tokens | `--mo-comp-progress-indicator-*`, `--mo-comp-progress-indicator-circular-*` |

## Example

The HTML of a circular progress indicator:

```html
<div class="mo-progress-indicator mo-is-circular" role="progressbar" aria-label="Uploading lasagne.jpg" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></div>
```

## Tokens

To restyle the circular progress indicator, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from `docs/m3-tokens/md.comp.progress-indicator.json` and `docs/m3-tokens/md.comp.progress-indicator.circular.json`.

```css
:root {
  --mo-comp-progress-indicator-active-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-progress-indicator-track-color: var(--mo-sys-color-secondary-container);
  --mo-comp-progress-indicator-stop-indicator-color: var(--mo-sys-color-primary);
  --mo-comp-progress-indicator-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-progress-indicator-track-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-progress-indicator-stop-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-progress-indicator-active-indicator-thickness: 4px;
  --mo-comp-progress-indicator-track-thickness: 4px;
  --mo-comp-progress-indicator-stop-indicator-size: 4px;
  --mo-comp-progress-indicator-active-indicator-track-space: 4px;
  --mo-comp-progress-indicator-circular-size: 40px;
  --mo-comp-progress-indicator-circular-with-wave-size: 48px;
  --mo-comp-progress-indicator-circular-active-indicator-thickness: 4px;
  --mo-comp-progress-indicator-circular-track-thickness: 4px;
  --mo-comp-progress-indicator-circular-track-active-indicator-space: var(--mo-sys-measurement-space50);
  --mo-comp-progress-indicator-circular-active-indicator-wave-amplitude: 1.6px;
  --mo-comp-progress-indicator-circular-active-indicator-wave-wavelength: 15px;
  --mo-comp-progress-indicator-circular-thick-size: 52px;
  --mo-comp-progress-indicator-circular-thick-active-indicator-thickness: 8px;
  --mo-comp-progress-indicator-circular-thick-track-thickness: 8px;
  --mo-comp-progress-indicator-circular-thick-track-active-indicator-space: 4px;
}
```

## Read more

- [Progress indicator](overview.md), for where Morpheme uses it, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/progress-indicators/specs) and [Guidelines](https://m3.material.io/components/progress-indicators/guidelines) of progress indicators in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
