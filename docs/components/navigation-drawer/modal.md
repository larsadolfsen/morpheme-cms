# Modal navigation drawer

A modal navigation drawer opens over the content and its scrim, and closes when a destination is chosen.

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-drawer` `mo-is-modal` |
| Tokens | `--mo-comp-navigation-drawer-*` |

## Example

The HTML of a modal navigation drawer:

```html
<dialog id="drawer" class="mo-navigation-drawer mo-is-modal" aria-label="Main menu">
  <nav aria-label="Main menu">
    <ul>
      <li><a class="mo-navigation-drawer__item" href="/menu/">Menu</a>
        <ul>
          <li><a class="mo-navigation-drawer__item" href="/menu/lunch/">Lunch</a></li>
        </ul>
      </li>
      <li><a class="mo-navigation-drawer__item" href="/contact/" aria-current="page">Contact</a></li>
    </ul>
  </nav>
  <a class="mo-button" href="/book/">Book a table</a>
</dialog>
```

- The drawer is a modal `dialog`, opened with `showModal()`, so the page behind it is inert and Escape closes it.
- The header's button follows the menu at the bottom of the drawer.

## Tokens

To change the modal navigation drawer in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token file `docs/m3-tokens/md.comp.navigation-drawer.json`.

```css
:root {
  --mo-comp-navigation-drawer-container-color: var(--mo-sys-color-surface);
  --mo-comp-navigation-drawer-modal-container-color: var(--mo-sys-color-surface-container-low);
  --mo-comp-navigation-drawer-standard-container-color: var(--mo-sys-color-surface);
  --mo-comp-navigation-drawer-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-navigation-drawer-modal-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-navigation-drawer-standard-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-navigation-drawer-container-height: 100;
  --mo-comp-navigation-drawer-container-shape: var(--mo-sys-shape-corner-large-end);
  --mo-comp-navigation-drawer-bottom-container-shape: var(--mo-sys-shape-corner-large-top);
  --mo-comp-navigation-drawer-container-width: 360px;
  --mo-comp-navigation-drawer-active-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-navigation-drawer-label-text-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-navigation-drawer-label-text-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-navigation-drawer-label-text-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-navigation-drawer-label-text-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-navigation-drawer-label-text-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-navigation-drawer-active-label-text-weight: var(--mo-sys-typescale-label-large-weight-prominent);
  --mo-comp-navigation-drawer-active-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-navigation-drawer-icon-size: 24px;
  --mo-comp-navigation-drawer-headline-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-navigation-drawer-headline-font: var(--mo-sys-typescale-title-small-font);
  --mo-comp-navigation-drawer-headline-line-height: var(--mo-sys-typescale-title-small-line-height);
  --mo-comp-navigation-drawer-headline-size: var(--mo-sys-typescale-title-small-size);
  --mo-comp-navigation-drawer-headline-tracking: var(--mo-sys-typescale-title-small-tracking);
  --mo-comp-navigation-drawer-headline-weight: var(--mo-sys-typescale-title-small-weight);
  --mo-comp-navigation-drawer-divider-color: var(--mo-sys-color-outline);
  --mo-comp-navigation-drawer-active-indicator-color: var(--mo-sys-color-secondary-container);
  --mo-comp-navigation-drawer-active-indicator-height: 56px;
  --mo-comp-navigation-drawer-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-navigation-drawer-active-indicator-width: 336px;
  --mo-comp-navigation-drawer-large-badge-label-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-navigation-drawer-large-badge-label-font: var(--mo-sys-typescale-label-large-font);
  --mo-comp-navigation-drawer-large-badge-label-line-height: var(--mo-sys-typescale-label-large-line-height);
  --mo-comp-navigation-drawer-large-badge-label-size: var(--mo-sys-typescale-label-large-size);
  --mo-comp-navigation-drawer-large-badge-label-tracking: var(--mo-sys-typescale-label-large-tracking);
  --mo-comp-navigation-drawer-large-badge-label-weight: var(--mo-sys-typescale-label-large-weight);
  --mo-comp-navigation-drawer-scrim-color: var(--mo-ref-palette-neutral-variant20);
  --mo-comp-navigation-drawer-scrim-opacity: 0.4;
  --mo-comp-navigation-drawer-active-hover-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-hover-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-active-hover-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-navigation-drawer-active-hover-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-hover-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-navigation-drawer-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-navigation-drawer-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-inner-offset);
  --mo-comp-navigation-drawer-active-focus-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-focus-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-active-focus-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-navigation-drawer-active-focus-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-focus-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-active-pressed-label-text-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-pressed-label-text-color: var(--mo-sys-color-on-surface);
  --mo-comp-navigation-drawer-active-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-navigation-drawer-active-pressed-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-navigation-drawer-inactive-pressed-icon-color: var(--mo-sys-color-on-surface);
}
```

## Read more

- [Navigation drawer](overview.md), for where Morpheme uses it, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-drawer/specs) and [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines) of navigation drawers in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
