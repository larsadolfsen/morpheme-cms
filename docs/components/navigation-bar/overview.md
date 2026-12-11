# Navigation bar

Navigation bars let people switch between UI views on smaller devices.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-bar` |
| Tokens | `--mo-comp-nav-bar-*`, `--mo-comp-nav-bar-item-vertical-*` |

## Example

The HTML of a navigation bar with three destinations:

```html
<nav class="mo-navigation-bar" aria-label="Editor">
  <a class="mo-navigation-bar__item" href="/editor/pages/" aria-current="page"><span class="mo-icon" aria-hidden="true">article</span>Pages</a>
  <a class="mo-navigation-bar__item" href="/editor/posts/"><span class="mo-icon" aria-hidden="true">edit</span>Posts</a>
  <a class="mo-navigation-bar__item" href="/editor/media/"><span class="mo-icon" aria-hidden="true">image</span>Media</a>
</nav>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/navigation-bar/overview):

- Use a navigation bar at the compact and medium breakpoints.
- Give it 3 to 5 destinations of equal importance.
- Keep the same destinations on every screen.

## Where Morpheme uses it

- **Editor:** Only the parts gallery shows a navigation bar. The editor's navigation uses the [navigation rail](../navigation-rail/overview.md) and the [navigation drawer](../navigation-drawer/overview.md).

## Markup

A navigation bar is a `nav` element with a link for each destination. The open destination has `aria-current`, a filled icon, and a bold label:

```html
<a class="mo-navigation-bar__item" href="/editor/media/">
  <span class="mo-icon" aria-hidden="true">image</span>Media
</a>
```

## Tokens

To change the navigation bar in your theme, set these tokens in its `styles/global.css`. The values shown are the base theme's, from the token files `docs/m3-tokens/md.comp.nav-bar.json` and `docs/m3-tokens/md.comp.nav-bar.item.vertical.json`.

```css
:root {
  --mo-comp-nav-bar-item-active-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-hovered-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-hovered-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-focused-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-focused-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-active-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-nav-bar-item-inactive-pressed-state-layer-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-container-elevation: var(--mo-sys-elevation-level2);
  --mo-comp-nav-bar-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-nav-bar-container-color: var(--mo-sys-color-surface-container);
  --mo-comp-nav-bar-item-active-indicator-color: var(--mo-sys-color-secondary-container);
  --mo-comp-nav-bar-item-active-label-text-color: var(--mo-sys-color-secondary);
  --mo-comp-nav-bar-item-inactive-label-text-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-bar-item-active-icon-color: var(--mo-sys-color-on-secondary-container);
  --mo-comp-nav-bar-item-inactive-icon-color: var(--mo-sys-color-on-surface-variant);
  --mo-comp-nav-bar-item-between-space: var(--mo-sys-measurement-space0);
  --mo-comp-nav-bar-item-active-indicator-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-nav-bar-item-active-indicator-icon-label-space: 4px;
  --mo-comp-nav-bar-item-icon-size: 24px;
  --mo-comp-nav-bar-container-height: 64px;
  --mo-comp-nav-bar-container-shape: var(--mo-sys-shape-corner-none);
  --mo-comp-nav-bar-item-vertical-label-text-font: var(--mo-sys-typescale-label-medium);
  --mo-comp-nav-bar-item-vertical-active-indicator-height: 32px;
  --mo-comp-nav-bar-item-vertical-active-indicator-width: 56px;
  --mo-comp-nav-bar-item-vertical-container-between-space: var(--mo-sys-measurement-space75);
  --mo-comp-nav-bar-item-vertical-active-indicator-icon-label-space: var(--mo-sys-measurement-space50);
}
```

## Accessibility

- The bar is a `navigation` landmark with a name.
- Tab moves between destinations, and Enter opens one.
- Labels stay whole at up to twice the text size, and the bar grows taller to fit them.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-bar/overview), [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), and [Accessibility](https://m3.material.io/components/navigation-bar/accessibility) of navigation bars in Material 3

## Notes

- The code draws it with `mo-nav-bar`, not `mo-navigation-bar` (`theme/ui/NavigationBar.tsx`).
