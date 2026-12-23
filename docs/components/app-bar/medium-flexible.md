# Medium flexible app bar

A medium flexible app bar, with `componentType: MediumFlexibleAppBar`, has a larger headline on a row under the left and right areas

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `MediumFlexibleAppBar` |
| Class | `mo-app-bar` `mo-app-bar--medium-flexible` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-app-bar-medium-flexible-*` |

## HTML

The site renders it as this HTML:

```html
<header>
  <div class="mo-app-bar mo-app-bar--medium-flexible">
    <div class="mo-app-bar__leading">
      <button type="button" class="mo-icon-button mo-icon-button--standard" aria-label="Open menu" aria-expanded="false" aria-controls="menu">
        <svg aria-hidden="true">…</svg>
      </button>
    </div>
    <div class="mo-app-bar__center">
      <a class="mo-app-bar__headline" href="/">Harbor Café</a>
    </div>
    <div class="mo-app-bar__trailing">
      <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
    </div>
  </div>
</header>
```

The center sits on a row under the left and right areas, so a long headline can wrap to two lines. On scroll, the bar shrinks to the height of a small app bar, with the center between the sides.

## Tokens

To change the medium flexible app bar in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token sets `md.comp.app-bar` and `md.comp.app-bar.medium-flexible`.

```css
:root {
  --mo-comp-app-bar-container-color: var(--mo-sys-color-surface);
  --mo-comp-app-bar-search-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-app-bar-search-label-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-app-bar-on-scroll-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-app-bar-search-on-scroll-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-app-bar-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-app-bar-on-scroll-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-app-bar-title-color: var(--mo-sys-color-on-surface);
  --mo-comp-app-bar-subtitle-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-app-bar-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-app-bar-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-app-bar-leading-space: var(--mo-sys-measurement-space50);
  --mo-comp-app-bar-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-app-bar-icon-button-space: var(--mo-sys-measurement-space0);
  --mo-comp-app-bar-search-leading-space: var(--mo-sys-measurement-space100);
  --mo-comp-app-bar-search-trailing-space: var(--mo-sys-measurement-space100);
  --mo-comp-app-bar-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-app-bar-avatar-size: 32px;
  --mo-comp-app-bar-icon-size: 24px;
  --mo-comp-app-bar-medium-flexible-container-height: 112px;
  --mo-comp-app-bar-medium-flexible-with-subtitle-container-height: 136px;
  --mo-comp-app-bar-medium-flexible-title-font: var(--mo-sys-typescale-headline-medium);
  --mo-comp-app-bar-medium-flexible-subtitle-font: var(--mo-sys-typescale-label-large);
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [App bar](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/app-bars/specs) and [Guidelines](https://m3.material.io/components/app-bars/guidelines) of app bars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
