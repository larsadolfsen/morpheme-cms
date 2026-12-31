# Basic dialog

A basic dialog is a small surface in the middle of the screen, over a scrim, with a headline, its content, and its actions

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-dialog` |
| Tokens | `--mo-comp-dialog-*` |

## Example

The HTML of a basic dialog:

```html
<dialog class="mo-dialog" role="alertdialog" aria-labelledby="promo-title" aria-describedby="promo-text">
  <button type="button" class="mo-icon-button mo-icon-button--standard mo-dialog__close" aria-label="Close">
    <svg aria-hidden="true">…</svg>
  </button>
  <img src="/media/coffee.webp" alt="A cup of coffee on the harbor wall" width="560" height="315">
  <h2 id="promo-title" class="mo-dialog__headline">10% off your first order</h2>
  <p id="promo-text" class="mo-dialog__supporting-text">Sign up and save on your first order.</p>
  <div class="mo-dialog__actions">
    <a class="mo-button mo-button--filled" href="/shop/">Shop now</a>
  </div>
</dialog>
```

- **Promotion:** its `name` is the headline, its `description` the supporting text, its `image` the image at the top, and its `potentialAction` the buttons. Morpheme makes the `dialog`, and `mo-dialog` is on a `div` inside it. See [What the visitor gets](../../apps/promotions.md#what-the-visitor-gets)
- **Role:** a basic dialog has the `alertdialog` role, is named by its headline, and is described by its supporting text
- **Opening:** the dialog opens with `showModal()`, so the page behind it is inert

## Tokens

To change the basic dialog in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token set `md.comp.dialog`.

```css
:root {
  --mo-comp-dialog-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-dialog-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-dialog-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-dialog-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-dialog-action-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-dialog-action-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-dialog-action-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-dialog-action-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-dialog-action-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-dialog-action-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-with-icon-icon-size: 24px;
  --mo-comp-dialog-with-icon-icon-color: var(--mo-sys-color-secondary);
  --mo-comp-dialog-subhead-font: var(--mo-sys-typescale-headline-small-font);
  --mo-comp-dialog-subhead-line-height: var(--mo-sys-typescale-headline-small-line-height);
  --mo-comp-dialog-subhead-size: var(--mo-sys-typescale-headline-small-size);
  --mo-comp-dialog-subhead-weight: var(--mo-sys-typescale-headline-small-weight);
  --mo-comp-dialog-subhead-tracking: var(--mo-sys-typescale-headline-small-tracking);
  --mo-comp-dialog-subhead-color: var(--mo-sys-color-on-surface);
  --mo-comp-dialog-headline-font: var(--mo-sys-typescale-headline-small-font);
  --mo-comp-dialog-headline-line-height: var(--mo-sys-typescale-headline-small-line-height);
  --mo-comp-dialog-headline-size: var(--mo-sys-typescale-headline-small-size);
  --mo-comp-dialog-headline-weight: var(--mo-sys-typescale-headline-small-weight);
  --mo-comp-dialog-headline-tracking: var(--mo-sys-typescale-headline-small-tracking);
  --mo-comp-dialog-headline-color: var(--mo-sys-color-on-surface);
  --mo-comp-dialog-with-divider-divider-color: var(--mo-sys-color-outline);
  --mo-comp-dialog-with-divider-divider-height: 1px;
  --mo-comp-dialog-supporting-text-font: var(--mo-sys-typescale-body-medium-font);
  --mo-comp-dialog-supporting-text-line-height: var(--mo-sys-typescale-body-medium-line-height);
  --mo-comp-dialog-supporting-text-size: var(--mo-sys-typescale-body-medium-size);
  --mo-comp-dialog-supporting-text-weight: var(--mo-sys-typescale-body-medium-weight);
  --mo-comp-dialog-supporting-text-tracking: var(--mo-sys-typescale-body-medium-tracking);
  --mo-comp-dialog-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-dialog-action-hover-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-hover-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-dialog-action-focus-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-focus-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-dialog-action-pressed-label-text-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-pressed-state-layer-color: var(--mo-sys-color-primary);
  --mo-comp-dialog-action-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
}
```

## Read more

- [Dialog](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/dialogs/specs) and [Guidelines](https://m3.material.io/components/dialogs/guidelines) of dialogs in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
