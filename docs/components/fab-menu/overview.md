# FAB menu

The floating action button (FAB) menu opens from a FAB to display multiple related actions.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-fab-menu` |
| Tokens | `--mo-comp-fab-menu-*`, `--mo-comp-fab-menu-primary-container-*`, `--mo-comp-fab-menu-primary-close-button-*` |

## Example

The HTML of a FAB menu that makes a page or a post:

```html
<div class="mo-fab-menu mo-is-primary">
  <button type="button" class="mo-fab mo-is-primary-container" aria-expanded="false" aria-controls="create" aria-label="New">
    <span class="mo-icon" aria-hidden="true">add</span>
  </button>
  <ul id="create" class="mo-fab-menu__list" hidden>
    <li><a class="mo-fab-menu__item" href="/editor/new/page/"><span class="mo-icon" aria-hidden="true">article</span>Page</a></li>
    <li><a class="mo-fab-menu__item" href="/editor/new/post/"><span class="mo-icon" aria-hidden="true">edit</span>Post</a></li>
  </ul>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/fab-menu/overview):

- A FAB menu shows 2 to 6 related actions.
- One FAB menu size works with every FAB size. Don't use it with an extended FAB.
- A FAB menu comes in three color sets: primary, secondary, and tertiary.

## Where Morpheme uses it

- **Editor:** A FAB menu makes something new on a list screen and on the start screen.

## Markup

The FAB is a `button` with `aria-expanded`. Its items are links or buttons in a list. When the menu is open, the FAB becomes its close button:

```html
<button type="button" class="mo-fab mo-is-primary" aria-expanded="true" aria-controls="create" aria-label="Close menu">
  <span class="mo-icon" aria-hidden="true">close</span>
</button>
```

## Tokens

To change the FAB menu in its primary colors in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.fab-menu.json`, `docs/m3-tokens/md.comp.fab-menu.primary-container.json` and `docs/m3-tokens/md.comp.fab-menu.primary.close-button.json`.

```css
:root {
  --mo-comp-fab-menu-close-button-container-height: 56px;
  --mo-comp-fab-menu-close-button-container-width: 56px;
  --mo-comp-fab-menu-close-button-icon-size: 20px;
  --mo-comp-fab-menu-close-button-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-close-button-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-fab-menu-close-button-between-space: var(--mo-sys-measurement-space100);
  --mo-comp-fab-menu-menu-item-container-height: 56px;
  --mo-comp-fab-menu-menu-item-label-text: var(--mo-sys-typescale-title-medium);
  --mo-comp-fab-menu-menu-item-icon-size: 24px;
  --mo-comp-fab-menu-menu-item-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-fab-menu-menu-item-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-fab-menu-menu-item-leading-space: var(--mo-sys-measurement-space300);
  --mo-comp-fab-menu-menu-item-icon-label-space: var(--mo-sys-measurement-space100);
  --mo-comp-fab-menu-menu-item-trailing-space: var(--mo-sys-measurement-space300);
  --mo-comp-fab-menu-menu-item-between-space: var(--mo-sys-measurement-space50);
  --mo-comp-fab-menu-primary-container-list-item-container-color: var(--mo-sys-color-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-fab-menu-primary-container-list-item-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-fab-menu-primary-container-list-item-hovered-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-hovered-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-hovered-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-container-list-item-focused-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-focused-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-focused-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-container-list-item-pressed-state-layer-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-fab-menu-primary-container-list-item-pressed-icon-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-container-list-item-pressed-label-text-color: var(--mo-sys-color-on-primary-container);
  --mo-comp-fab-menu-primary-close-button-container-color: var(--mo-sys-color-primary);
  --mo-comp-fab-menu-primary-close-button-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-fab-menu-primary-close-button-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-hovered-container-elevation: var(--mo-sys-elevation-level4);
  --mo-comp-fab-menu-primary-close-button-hovered-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-hovered-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-focused-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-close-button-focused-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-focused-icon-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-pressed-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-fab-menu-primary-close-button-pressed-state-layer-color: var(--mo-sys-color-on-primary);
  --mo-comp-fab-menu-primary-close-button-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-fab-menu-primary-close-button-pressed-icon-color: var(--mo-sys-color-on-primary);
}
```

## Accessibility

- The FAB's name says what the menu holds, like "New". The close button's name is "Close menu", and `aria-expanded` tells a screen reader its state.
- Each item is a tab stop, named by its label. Space or Enter activates it.
- Escape closes the menu and puts the focus back on the FAB.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every item.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/fab-menu/overview), [Specs](https://m3.material.io/components/fab-menu/specs), [Guidelines](https://m3.material.io/components/fab-menu/guidelines), and [Accessibility](https://m3.material.io/components/fab-menu/accessibility) of FAB menus in Material 3

## Notes

- The code's colors are `fabMenuKinds` in `theme/ui/FabMenu.tsx`: primary, secondary, and tertiary.
