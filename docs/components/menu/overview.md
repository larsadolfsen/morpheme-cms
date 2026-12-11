# Menu

Menus display a list of choices on a temporary surface.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-menu` |
| Tokens | `--mo-comp-menus-*`, `--mo-comp-menus-standard-*` |

## Example

The HTML of the menu that opens a page's sub-pages in the header:

```html
<a href="/menu/">Menu</a>
<button type="button" aria-expanded="false" aria-controls="menu-0" aria-label="Pages under Menu">
  <span class="mo-icon" aria-hidden="true">keyboard_arrow_down</span>
</button>
<div id="menu-0" class="mo-menu-surface">
  <ul class="mo-menu">
    <li><a class="mo-menu__item" href="/menu/lunch/">Lunch</a></li>
  </ul>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/menus/overview):

- Use a menu for a temporary set of actions. To keep actions on the screen, use a toolbar.
- A menu can open from an icon button, a split button, a text field, and other components.
- Vertical menus can use vibrant colors, gaps, dividers, and submenus.

## Where Morpheme uses it

- **Site:** A menu shows a main menu item's sub-pages in the header on a wide screen. It opens on hover and with the button beside the item.
- **Editor:** Menus hold the actions of a row or a block, and the choices of a text field menu.

## Markup

The site's submenus are links in a list, because a site's navigation is a disclosure, not an application menu. The editor's menus use the `menu` and `menuitem` roles:

```html
<button type="button" aria-haspopup="menu" aria-expanded="true" aria-controls="row-actions" aria-label="More">
  <span class="mo-icon" aria-hidden="true">more_vert</span>
</button>
<ul id="row-actions" class="mo-menu" role="menu" popover>
  <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Duplicate</button></li>
  <li role="none"><button type="button" class="mo-menu__item" role="menuitem">Delete</button></li>
</ul>
```

## Tokens

To change the menu in its standard colors in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.menus.json` and `docs/m3-tokens/md.comp.menus.standard.json`.

```css
:root {
  --mo-comp-menus-menu-item-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-menus-menu-item-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-menus-menu-item-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-menus-menu-item-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-menus-menu-item-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-menus-menu-item-supporting-text-font: var(--mo-sys-typescale-body-small-font);
  --mo-comp-menus-menu-item-supporting-text-line-height: var(--mo-sys-typescale-body-small-line-height);
  --mo-comp-menus-menu-item-supporting-text-size: var(--mo-sys-typescale-body-small-size);
  --mo-comp-menus-menu-item-supporting-text-tracking: var(--mo-sys-typescale-body-small-tracking);
  --mo-comp-menus-menu-item-supporting-text-weight: var(--mo-sys-typescale-body-small-weight);
  --mo-comp-menus-menu-item-trailing-supporting-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-menus-menu-item-trailing-supporting-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-menus-menu-item-trailing-supporting-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-menus-menu-item-trailing-supporting-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-menus-menu-item-trailing-supporting-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-menus-menu-item-selected-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-horizontal-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-menus-horizontal-menu-item-hovered-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-horizontal-menu-item-focused-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-horizontal-menu-item-pressed-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-horizontal-menu-item-selected-hovered-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-menus-horizontal-menu-item-selected-focused-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-menus-horizontal-menu-item-selected-pressed-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-menus-horizontal-icon-only-menu-item-selected-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-menus-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-menus-active-container-shape: var(--mo-sys-shape-corner-large);
  --mo-comp-menus-inactive-container-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-menus-group-shape: var(--mo-sys-shape-corner-small);
  --mo-comp-menus-menu-item-shape: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-menus-menu-item-first-child-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-menu-item-first-child-inner-corner-corner-size: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-menus-menu-item-last-child-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-menus-menu-item-last-child-inner-corner-corner-size: var(--mo-sys-shape-corner-extra-small);
  --mo-comp-menus-horizontal-container-top-space: var(--mo-sys-measurement-space100);
  --mo-comp-menus-horizontal-container-bottom-space: var(--mo-sys-measurement-space100);
  --mo-comp-menus-horizontal-menu-item-leading-space: var(--mo-sys-measurement-space150);
  --mo-comp-menus-horizontal-menu-item-trailing-space: var(--mo-sys-measurement-space150);
  --mo-comp-menus-horizontal-menu-item-between-space: var(--mo-sys-measurement-space150);
  --mo-comp-menus-horizontal-menu-item-top-space: var(--mo-sys-measurement-space75);
  --mo-comp-menus-horizontal-menu-item-bottom-space: var(--mo-sys-measurement-space75);
  --mo-comp-menus-horizontal-icon-only-menu-item-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-horizontal-icon-only-menu-item-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-horizontal-icon-only-menu-item-top-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-horizontal-icon-only-menu-item-bottom-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-horizontal-icon-only-gap: var(--mo-sys-measurement-space50);
  --mo-comp-menus-gap: var(--mo-sys-measurement-space25);
  --mo-comp-menus-group-padding: var(--mo-sys-measurement-space25);
  --mo-comp-menus-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-menus-menu-item-height: 44px;
  --mo-comp-menus-menu-item-top-space: var(--mo-sys-measurement-space100);
  --mo-comp-menus-menu-item-bottom-space: var(--mo-sys-measurement-space100);
  --mo-comp-menus-menu-item-leading-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-menu-item-trailing-space: var(--mo-sys-measurement-space200);
  --mo-comp-menus-menu-item-between-space: var(--mo-sys-measurement-space150);
  --mo-comp-menus-menu-item-leading-icon-size: 20px;
  --mo-comp-menus-menu-item-trailing-icon-size: 20px;
  --mo-comp-menus-menu-item-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-menus-menu-item-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-menus-menu-item-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-inner-offset);
  --mo-comp-menus-standard-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-menus-standard-section-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-menus-standard-menu-item-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-menus-standard-menu-item-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-trailing-supporting-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-icon-button-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-menus-standard-icon-button-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-disabled-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-disabled-label-text-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-disabled-supporting-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-disabled-supporting-text-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-disabled-trailing-supporting-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-disabled-trailing-supporting-text-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-disabled-leading-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-disabled-leading-icon-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-disabled-trailing-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-menus-standard-disabled-icon-button-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-hovered-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-hovered-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-hovered-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-hovered-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-icon-button-hovered-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-focused-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-focused-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-focused-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-focused-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-icon-button-focused-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-pressed-leading-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-menu-item-pressed-trailing-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-menus-standard-icon-button-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-active-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-menus-standard-menu-item-active-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-selected-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-leading-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-trailing-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-trailing-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-icon-button-selected-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-menus-standard-icon-button-selected-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-disabled-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-disabled-container-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-selected-disabled-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-disabled-label-text-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-selected-disabled-leading-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-disabled-leading-icon-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-selected-disabled-trailing-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-disabled-trailing-icon-opacity: 0.38;
  --mo-comp-menus-standard-menu-item-selected-disabled-trailing-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-icon-button-disabled-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-selected-hovered-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-trailing-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-leading-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-hovered-trailing-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-icon-button-selected-hovered-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-selected-focused-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-trailing-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-leading-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-focused-trailing-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-icon-button-selected-focused-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-state-layer-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-menus-standard-menu-item-selected-pressed-label-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-trailing-supporting-text-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-leading-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-menu-item-selected-pressed-trailing-icon-color: var(--mo-sys-color-on-tertiary-container);
  --mo-comp-menus-standard-icon-button-selected-pressed-state-layer-color: var(--mo-sys-color-on-tertiary-container);
}
```

## Accessibility

- Space or Enter opens a menu, and Escape closes it and puts the focus back on its button.
- The up and down arrow keys move between items, Home and End to the first and last item, and a letter to the next item that starts with it. The left and right arrow keys open and close a submenu.
- Each item's name is its label. The site's submenu links stay in the tab order, so Tab still goes through them.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every menu item.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/menus/overview), [Specs](https://m3.material.io/components/menus/specs), [Guidelines](https://m3.material.io/components/menus/guidelines), and [Accessibility](https://m3.material.io/components/menus/accessibility) of menus in Material 3

## Notes

- The vibrant colors are the token file `docs/m3-tokens/md.comp.menus.vibrant.json`, and the code turns them on with `mo-is-vibrant` (`theme/ui/Menu.tsx`).
