# Collapsed navigation rail

A collapsed navigation rail is a narrow column that shows each destination's icon above its label

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-nav-rail` `mo-nav-rail--collapsed` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-collapsed-*`, `--mo-comp-nav-rail-item-*` |

## Example

The HTML of a collapsed navigation rail:

```html
<nav class="mo-nav-rail mo-nav-rail--collapsed" aria-label="Editor">
  <a class="mo-nav-rail__item" href="/editor/pages/" aria-current="page"><svg aria-hidden="true">…</svg>Pages</a>
</nav>
```

## As a block

The collapsed navigation rail is also a block, the navigation rail, so an editor can place a narrow column of destinations anywhere a block goes. The [navigation sidebar](expanded.md#as-a-block) is the block that only shows the expanded rail.

- **Component:** an `ItemList` with `componentType: NavigationRail`, like every [block](../../develop/blocks.md#components). The value is Morpheme's choice
- **Entries:** its own entries, each with a `name`, a `url` or a page, and an `icon`, in one level. Or it shows the top level of any [menu](../../develop/content-types.md#globals), which its `source` names by `@id`, like `{ "@id": "k7d2" }`
- **Sub-pages:** an entry with sub-pages is a link to its own page, and its sub-pages open in a menu beside its icon. An entry with no link only opens that menu
- **Place:** it follows the window size, like the navigation rail itself. From medium windows up it shows the collapsed rail. On compact windows it shows only the menu button, which opens the expanded rail as a modal over the page, with a scrim. Material 3's navigation rail guidelines say a compact window never gets a standard rail
- **Look:** the same markup and tokens as above

The block's data, as JSON in a page's `text` as `::block{#rail-aside}`:

```json
{
  "@type": "ItemList",
  "@id": "rail-aside",
  "componentType": "NavigationRail",
  "entryMode": "dynamic",
  "source": { "@id": "k7d2" }
}
```

## Tokens

To restyle the collapsed navigation rail, set these tokens in your theme's `styles/global.css`. The values below are Material 3's, which the base theme uses, from the token sets `md.comp.nav-rail`, `md.comp.nav-rail.collapsed`, and `md.comp.nav-rail.item`.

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
  --mo-comp-nav-rail-collapsed-container-width: 96px;
  --mo-comp-nav-rail-collapsed-narrow-container-width: 80px;
  --mo-comp-nav-rail-collapsed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-nav-rail-collapsed-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-rail-collapsed-container-color: var(--mo-sys-color-surface);
  --mo-comp-nav-rail-collapsed-item-vertical-space: var(--mo-sys-measurement-space50);
  --mo-comp-nav-rail-collapsed-top-space: 44px;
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

- [Navigation rail](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-rail/specs) and [Guidelines](https://m3.material.io/components/navigation-rail/guidelines) of navigation rails in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
