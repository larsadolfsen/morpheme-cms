# FAB

The markup, classes, and tokens of a FAB, and how to use and extend them in an app or a theme

## Example

The HTML of a FAB that makes a new page:

```html
<button type="button" class="mo-fab mo-fab--primary-container" aria-label="New page">
  <svg aria-hidden="true">…</svg>
</button>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-fab` |
| Variant classes | FAB: none, the default<br>Medium FAB: `mo-fab--medium`<br>Large FAB: `mo-fab--large` |
| Tokens | `--mo-comp-fab-*`, `--mo-comp-fab-primary-container-*`, `--mo-comp-fab-medium-*`, `--mo-comp-fab-large-*` |

## Markup

A FAB is a `button` element, or an `a` element when it opens a page, with its name in `aria-label`:

```html
<a class="mo-fab mo-fab--primary-container" href="/editor/new/" aria-label="New page">
  <svg aria-hidden="true">…</svg>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Place a FAB on the page

Add `data-fab` to the screen's one main action, or to the element that holds it, and the base theme places it. It stands fixed at the window's end edge, with Material 3's window margin to the edges (`--mo-ref-space-200`, 16dp, and `--mo-ref-space-300`, 24dp from the medium window size). It scales out while the page scrolls down and comes back when the page scrolls up or reaches its end, and waits a moment before it moves, so a scroll that changes direction again straight away moves nothing. Where a browser can't tell the scroll direction, the FAB stays in place. The page's footer leaves room for it at the end of its last row: the FAB's width (`--mo-comp-fab-container-width`) and one grid gutter (`--mo-sys-grid-gutter`). From the expanded window size a navigation rail or standard drawer that has a `data-fab-slot` element holds the FAB at its top instead, at resting level 0: move the FAB into that element and drop its `data-fab`. The theme's `NavigationRail` renders the element when you pass `fabSlot`.

```html
<a class="mo-extended-fab mo-is-primary" data-fab href="/book/">Book</a>
```

## Use a FAB in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render a `button` element, or an `a` element when the FAB opens a page
2. Add `mo-fab`, a size class for medium or large, and a color class such as `mo-fab--primary-container`
3. Name the action in `aria-label`, and hide the icon with `aria-hidden="true"`
4. Put the FAB after the screen's content in the source

## Use a FAB in a theme

A theme changes a FAB by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the size and color set you change, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-fab-primary-container-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-fab-primary-container-icon-color: var(--mo-sys-color-on-tertiary-container);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/floating-action-button/specs) of FABs in Material 3

## What's missing

None.

## Open questions

None.
