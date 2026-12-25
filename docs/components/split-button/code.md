# Split button

The markup, classes, and tokens of a split button, and how to use and extend them in an app or a theme

## Example

The HTML of a split button that publishes a page:

```html
<div class="mo-split-button">
  <button type="button" class="mo-button mo-button--filled mo-split-button__leading">Publish</button>
  <button type="button" class="mo-button mo-button--filled mo-split-button__trailing" aria-label="More ways to publish" aria-expanded="false" aria-controls="publish-menu">
    <svg aria-hidden="true">…</svg>
  </button>
  <ul id="publish-menu" class="mo-menu mo-split-button__menu" role="menu" aria-label="More ways to publish" hidden>
    <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Schedule</button></li>
  </ul>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-split-button`, with `mo-split-button__leading` and `mo-split-button__trailing` on its two buttons |
| Variant classes | On both buttons, the button's color and size: `mo-split-button--filled`, `mo-split-button--tonal`, `mo-split-button--elevated`, or `mo-split-button--outlined`, and `mo-split-button--xsmall`, `mo-split-button--medium`, `mo-split-button--large`, or `mo-split-button--xlarge`. Small has no size class |
| Tokens | `--mo-comp-split-button-xsmall-*`, `--mo-comp-split-button-small-*`, `--mo-comp-split-button-medium-*`, `--mo-comp-split-button-large-*`, `--mo-comp-split-button-xlarge-*` |

## Markup

- **Leading button:** the main action, a `button`, or an `a` when it opens a page
- **Trailing button:** opens a [menu](../menu/overview.md) with the other ways to do it. Its `aria-label` names the menu, and `aria-expanded` says whether it's open
- **Size and color:** both buttons take the same classes, so they always match. Without a size class, a split button is small, like a button

## Tokens

Each size has its own tokens, named after the size, like `--mo-comp-split-button-large-container-height`. To change a split button in your theme, set its size's tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from each size's Material 3 token set, like `md.comp.split-button.large`.

The small split button, from `md.comp.split-button.small`:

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
  --mo-comp-split-button-small-trailing-button-inner-corner-selected-corner-size: 50%;
}
```

The extra small split button, from `md.comp.split-button.xsmall`:

```css
:root {
  --mo-comp-split-button-xsmall-container-height: 32px;
  --mo-comp-split-button-xsmall-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-xsmall-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-xsmall-inner-corner-corner-size: var(--mo-sys-shape-corner-value-extra-small);
  --mo-comp-split-button-xsmall-outer-corner-corner-size: 50%;
  --mo-comp-split-button-xsmall-leading-button-leading-space: var(--mo-sys-measurement-space150);
  --mo-comp-split-button-xsmall-leading-button-trailing-space: var(--mo-sys-measurement-space125);
  --mo-comp-split-button-xsmall-trailing-button-icon-size: 22px;
  --mo-comp-split-button-xsmall-trailing-button-leading-space: 13px;
  --mo-comp-split-button-xsmall-trailing-button-trailing-space: 13px;
  --mo-comp-split-button-xsmall-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-small);
  --mo-comp-split-button-xsmall-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-small);
  --mo-comp-split-button-xsmall-trailing-button-inner-corner-selected-corner-size: 50%;
}
```

The medium split button, from `md.comp.split-button.medium`:

```css
:root {
  --mo-comp-split-button-medium-container-height: 56px;
  --mo-comp-split-button-medium-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-medium-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-medium-inner-corner-corner-size: var(--mo-sys-shape-corner-value-extra-small);
  --mo-comp-split-button-medium-leading-button-leading-space: var(--mo-sys-measurement-space300);
  --mo-comp-split-button-medium-leading-button-trailing-space: var(--mo-sys-measurement-space300);
  --mo-comp-split-button-medium-trailing-button-icon-size: 26px;
  --mo-comp-split-button-medium-trailing-button-leading-space: 15px;
  --mo-comp-split-button-medium-trailing-button-trailing-space: 15px;
  --mo-comp-split-button-medium-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-medium-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-medium-trailing-button-inner-corner-selected-corner-size: 50%;
}
```

The large split button, from `md.comp.split-button.large`:

```css
:root {
  --mo-comp-split-button-large-container-height: 96px;
  --mo-comp-split-button-large-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-large-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-large-inner-corner-corner-size: var(--mo-sys-shape-corner-value-small);
  --mo-comp-split-button-large-leading-button-leading-space: var(--mo-sys-measurement-space600);
  --mo-comp-split-button-large-leading-button-trailing-space: var(--mo-sys-measurement-space600);
  --mo-comp-split-button-large-trailing-button-icon-size: 38px;
  --mo-comp-split-button-large-trailing-button-leading-space: 29px;
  --mo-comp-split-button-large-trailing-button-trailing-space: 29px;
  --mo-comp-split-button-large-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-large-increased);
  --mo-comp-split-button-large-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-large-increased);
  --mo-comp-split-button-large-trailing-button-inner-corner-selected-corner-size: 50%;
}
```

The extra large split button, from `md.comp.split-button.xlarge`:

```css
:root {
  --mo-comp-split-button-xlarge-container-height: 136px;
  --mo-comp-split-button-xlarge-between-space: var(--mo-sys-measurement-space25);
  --mo-comp-split-button-xlarge-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-split-button-xlarge-inner-corner-corner-size: var(--mo-sys-shape-corner-value-medium);
  --mo-comp-split-button-xlarge-leading-button-leading-space: var(--mo-sys-measurement-space800);
  --mo-comp-split-button-xlarge-leading-button-trailing-space: var(--mo-sys-measurement-space800);
  --mo-comp-split-button-xlarge-trailing-button-icon-size: 50px;
  --mo-comp-split-button-xlarge-trailing-button-leading-space: 43px;
  --mo-comp-split-button-xlarge-trailing-button-trailing-space: 43px;
  --mo-comp-split-button-xlarge-inner-corner-hovered-corner-size: var(--mo-sys-shape-corner-value-large-increased);
  --mo-comp-split-button-xlarge-inner-corner-pressed-corner-size: var(--mo-sys-shape-corner-value-large-increased);
  --mo-comp-split-button-xlarge-trailing-button-inner-corner-selected-corner-size: 50%;
}
```

## Use a split button in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `div` with `mo-split-button`
2. Render the main action as a [button](../button/code.md) with `mo-split-button__leading`, and the menu button with `mo-split-button__trailing`
3. Give both buttons the same color and size classes, so they always match
4. Name the menu button in `aria-label`, and set `aria-expanded` and `aria-controls`
5. Render the other actions as a [menu](../menu/code.md)

## Use a split button in a theme

A theme changes a split button by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the size you change, from the token lists above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-split-button-small-container-height: 48px;
  --mo-comp-split-button-small-between-space: var(--mo-sys-measurement-space50);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/split-button/specs) of split buttons in Material 3

## What's missing

None.

## Open questions

None.
