# Medium flexible app bar

A medium flexible app bar, with `componentType: MediumFlexibleAppBar`, has a larger title on a row under the actions.

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `MediumFlexibleAppBar` |
| Class | `mo-app-bar` `mo-is-medium-flexible` |
| Tokens | `--mo-comp-app-bar-*`, `--mo-comp-app-bar-medium-flexible-*` |

## Example

A header shown as a medium flexible app bar, as JSON in the `data` column of its row:

```json
{
  "@type": "WPHeader",
  "@id": "g1h2",
  "componentType": "MediumFlexibleAppBar",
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
<header class="mo-app-bar mo-is-medium-flexible">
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

To change the medium flexible app bar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.app-bar.json` and `docs/m3-tokens/md.comp.app-bar.medium-flexible.json`.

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

- [App bar](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/app-bars/specs) and [Guidelines](https://m3.material.io/components/app-bars/guidelines) of app bars in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
