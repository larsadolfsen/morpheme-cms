# Expanded navigation rail

An expanded navigation rail is a wider column with each destination's icon beside its label, and room for sections.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-rail` `mo-is-expanded` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-expanded-*`, `--mo-comp-nav-rail-item-*` |

## Example

The HTML of a expanded navigation rail:

```html
<nav class="mo-navigation-rail mo-is-expanded" aria-label="Editor">
  <a class="mo-navigation-rail__item" href="/editor/pages/" aria-current="page"><span class="mo-icon" aria-hidden="true">article</span>Pages</a>
  <p class="mo-navigation-rail__section">Site</p>
  <a class="mo-navigation-rail__item" href="/editor/settings/"><span class="mo-icon" aria-hidden="true">settings</span>Settings</a>
</nav>
```

## Tokens

To change the expanded navigation rail in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.nav-rail.json`, `docs/m3-tokens/md.comp.nav-rail.expanded.json` and `docs/m3-tokens/md.comp.nav-rail.item.json`.

```css
:root {
  --mo-comp-nav-rail-item-active-indicator-color: var(--mo-sys-color-secondary-container);
  --mo-comp-nav-rail-item-active-label-text-color: var(--mo-sys-color-secondary);
  --mo-comp-nav-rail-item-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-rail-item-active-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-rail-item-active-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-item-active-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-nav-rail-item-inactive-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-rail-expanded-container-width-minimum: 220px;
  --mo-comp-nav-rail-expanded-container-width-maximum: 360px;
  --mo-comp-nav-rail-expanded-top-space: 44px;
  --mo-comp-nav-rail-expanded-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-nav-rail-expanded-modal-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-nav-rail-expanded-container-color: var(--mo-sys-color-surface);
  --mo-comp-nav-rail-expanded-modal-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-nav-rail-expanded-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-rail-expanded-modal-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-nav-rail-expanded-between-item-space: 0px;
  --mo-comp-nav-rail-expanded-vertical-trailing-space: 20px;
  --mo-comp-nav-rail-item-icon-size: 24px;
  --mo-comp-nav-rail-item-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-nav-rail-item-active-indicator-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-nav-rail-item-active-indicator-icon-label-space: var(--mo-sys-measurement-space100);
  --mo-comp-nav-rail-item-active-indicator-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-nav-rail-item-container-height: 64px;
  --mo-comp-nav-rail-item-short-container-height: 56px;
  --mo-comp-nav-rail-item-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-rail-item-container-vertical-space: var(--mo-sys-measurement-space75);
  --mo-comp-nav-rail-item-header-space-minimum: var(--mo-sys-measurement-space500);
}
```

## Read more

- [Navigation rail](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-rail/specs) and [Guidelines](https://m3.material.io/components/navigation-rail/guidelines) of navigation rails in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
