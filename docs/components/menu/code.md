# Menu

The markup, classes, and tokens of a menu, and how to use and extend them in an app or a theme

## Example

The HTML of the menu that opens a page's sub-pages in the header:

```html
<a href="/menu/">Menu</a>
<button type="button" aria-expanded="false" aria-controls="menu-0" aria-label="Pages under Menu">
  <svg aria-hidden="true">…</svg>
</button>
<ul id="menu-0" class="mo-menu">
  <li><a class="mo-menu__item" href="/menu/lunch/">Lunch</a></li>
  <li>
    <a class="mo-menu__item" href="https://example.com/gift-cards/" target="_blank" rel="noopener">Gift cards<svg aria-hidden="true">…</svg></a>
  </li>
</ul>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-menu` |
| Variant classes | Standard colors: none<br>Vibrant colors: `mo-menu--vibrant`, which fills the menu with the tertiary container color |
| Tokens | `--mo-comp-menus-*`, `--mo-comp-menus-standard-*` |

## Markup

A site's submenus are links in a list, because navigation is a disclosure, not an application menu. A menu of commands is a `popover`. Its button is a command invoker with `commandfor` and `command="toggle-popover"`, so the browser opens and closes it and keeps `aria-expanded`. The popover comes right after its button, and inside it a `focusgroup="menu nomemory"` gives the items the `menuitem` role and the arrow keys, so the markup has no `role="menu"` or `role="menuitem"`:

```html
<button type="button" id="row-actions-button" aria-haspopup="menu" aria-label="More" commandfor="row-actions" command="toggle-popover">
  <svg aria-hidden="true">…</svg>
</button>
<div id="row-actions" class="mo-menu" popover="auto">
  <div focusgroup="menu nomemory" aria-labelledby="row-actions-button">
    <button type="button" class="mo-menu__item">Duplicate</button>
    <button type="button" class="mo-menu__item">Delete</button>
  </div>
</div>
```

A submenu is a `popover="auto"` right after its item, inside the parent's focus group, and the browser places each menu with CSS anchor positioning and flips it where it doesn't fit.

## Open a menu from an element of your own

The theme's `Menu` opens from any element, such as an icon button, a toolbar button or a chip, when you give it the element in `anchor`. The menu is a `popover="manual"` placed with CSS anchor positioning beside the anchor, and it flips where it doesn't fit. The page owns the open state, so `anchor` is `null` while the menu is closed:

```tsx
<Menu anchor={opener} label="Row actions" onClose={() => setOpener(null)}>
  <MenuItem onClick={duplicate}>Duplicate</MenuItem>
  <MenuItem submenu={<MenuItem onClick={moveUp}>Move up</MenuItem>}>Move</MenuItem>
</Menu>
```

- **`anchor`:** the element the menu opens from, or `null` for closed
- **`label`:** the menu's accessible name
- **`onClose`:** called when an item is chosen, on Escape, Tab, and a press outside the menu
- **`keepFocus`:** opens the menu from a pointer without moving the focus into it, for a menu that acts on what is selected in a field, like the formatting menus of a text toolbar. A keyboard opens it with the focus on the first item either way

## Tokens

To change the menu in its standard colors in your theme, set these tokens in its `styles/global.css`. The values shown are Material 3's, which the base theme uses, from the token sets `md.comp.menus` and `md.comp.menus.standard`.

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

## Use a menu in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `button` with `aria-expanded` and `aria-controls` that names the list
2. Render the list as a `ul` with `mo-menu`, and each item as a link or a button with `mo-menu__item`
3. Add `mo-menu--vibrant` for the tertiary container colors
4. Open the menu on the button, and on hover for a menu in the header

## Use a menu in a theme

A theme changes a menu by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the menu, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-menus-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/menus/specs) of menus in Material 3

## What's missing

None.

## Open questions

None.
