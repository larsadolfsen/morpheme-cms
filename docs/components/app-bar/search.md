# Search app bar

A search app bar, with `componentType: SearchAppBar`, puts a search bar in the middle of the app bar.

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SearchAppBar` |
| Class | `mo-app-bar` `mo-is-search` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-search-bar-*` |

## Example

A header shown as a search app bar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "g1h2",
  "componentType": "SearchAppBar",
  "potentialAction": [
    {
      "name": "Book a table",
      "target": "/book/",
      "componentType": "FilledButton"
    }
  ]
}
```

## Stored data

- `componentType` is the only field that changes between the app bar variants. The header's button stays in `potentialAction`.

## HTML

The site writes this HTML for it:

```html
<header class="mo-app-bar mo-is-search">
  <button type="button" class="mo-icon-button mo-is-standard" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">
    <span class="mo-icon" aria-hidden="true">menu</span>
  </button>
  <a class="mo-app-bar__title" href="/">Harbor Café</a>
  <div class="mo-app-bar__trailing">
    <a class="mo-button" href="/book/">Book a table</a>
  </div>
</header>
```

## Tokens

To change the search app bar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.app-bar.json` and `docs/m3-tokens/md.comp.search-bar.json`.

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
  --mo-comp-search-bar-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-search-bar-hover-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-container-color: var(--mo-sys-color-surface-container-high);
  --mo-comp-search-bar-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-search-bar-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-search-bar-pressed-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-search-bar-input-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-search-bar-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-search-bar-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-search-bar-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-search-bar-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-leading-icon-leading-icon-label-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-trailing-icon-label-trailing-icon-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-contained-leading-margin: var(--mo-sys-measurement-space300);
  --mo-comp-search-bar-contained-trailing-margin: var(--mo-sys-measurement-space300);
  --mo-comp-search-bar-container-height: 56px;
  --mo-comp-search-bar-contained-motion-spring: var(--mo-sys-motion-spring-fast-spatial);
  --mo-comp-search-bar-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-search-bar-contained-leading-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-avatar-size: 30px;
  --mo-comp-search-bar-contained-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-avatar-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-search-bar-contained-no-actions-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-contained-no-actions-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-search-bar-icon-size: 24px;
  --mo-comp-search-bar-contained-icon-label-gap: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-contained-avatar-target-size: 48px;
  --mo-comp-search-bar-supporting-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-bar-contained-trailing-actions-gap: var(--mo-sys-measurement-space0);
  --mo-comp-search-bar-supporting-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-bar-contained-trailing-actions-leading-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-supporting-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-bar-contained-trailing-actions-trailing-space: var(--mo-sys-measurement-space50);
  --mo-comp-search-bar-supporting-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-bar-supporting-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-bar-input-text-font: var(--mo-sys-typescale-body-large-font);
  --mo-comp-search-bar-input-text-line-height: var(--mo-sys-typescale-body-large-line-height);
  --mo-comp-search-bar-input-text-size: var(--mo-sys-typescale-body-large-size);
  --mo-comp-search-bar-input-text-weight: var(--mo-sys-typescale-body-large-weight);
  --mo-comp-search-bar-input-text-tracking: var(--mo-sys-typescale-body-large-tracking);
  --mo-comp-search-bar-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
}
```

## Read more

- [App bar](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/app-bars/specs) and [Guidelines](https://m3.material.io/components/app-bars/guidelines) of app bars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
