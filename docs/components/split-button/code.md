# Split button

The markup, classes, and tokens of a split button

## Example

The HTML of a split button that publishes a page:

```html
<div class="mo-split-button mo-is-filled">
  <button type="button" class="mo-button">Publish</button>
  <button type="button" class="mo-icon-button" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
    <span class="mo-icon" aria-hidden="true">keyboard_arrow_down</span>
  </button>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-split-button` |
| Tokens | `--mo-comp-split-button-small-*` |

## Markup

The leading button is a `button`. The trailing button opens a [menu](../menu/overview.md) and has `aria-expanded`:

```html
<ul id="publish-menu" class="mo-menu" role="menu">
  <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Schedule</button></li>
</ul>
```

## Tokens

To change the small split button in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.split-button.small.json`.

```css
:root {
  --mo-comp-split-button-small-container-height: 40px;
  --mo-comp-split-button-small-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-small-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-small-inner-corner-corner-size: var(--mo-sys-shape-corner-value-extra-small);
  --mo-comp-split-button-small-leading-button-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-split-button-small-leading-button-trailing-space: var(--mo-sys-measurement-space150);
  --mo-comp-split-button-small-trailing-button-icon-size: 22px;
  --mo-comp-split-button-small-trailing-button-leading-space: 13px;
  --mo-comp-split-button-small-trailing-button-trailing-space: 13px;
  --mo-comp-split-button-small-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-small-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-small-trailing-button-inner-corner-selected-corner-size: 50;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/split-button/specs) of split buttons in Material 3

## What's missing

- The page shows only the small split button. Material 3 gives a split button the five sizes of a button.

## Open questions

None.
