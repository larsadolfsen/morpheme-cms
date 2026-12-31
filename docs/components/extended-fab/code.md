# Extended FAB

The markup, classes, and tokens of an extended FAB, and how to use and extend them in an app or a theme

## Example

The HTML of the booking button, a small extended FAB:

```html
<a class="mo-extended-fab mo-extended-fab--small mo-extended-fab--primary-container" href="/book/">
  <svg aria-hidden="true">…</svg>
  <span class="mo-extended-fab__label">Book an appointment</span>
</a>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-extended-fab` |
| Variant classes | Small extended FAB: `mo-extended-fab--small`<br>Medium extended FAB: `mo-extended-fab--medium`<br>Large extended FAB: `mo-extended-fab--large` |
| Tokens | `--mo-comp-extended-fab-small-*`, `--mo-comp-extended-fab-primary-container-*`, `--mo-comp-extended-fab-medium-*`, `--mo-comp-extended-fab-large-*` |

## Markup

An extended FAB is an `a` element when it opens an address, and a `button` element when it opens a [promotion](../../data/globals.md#morphemes-promotions), like a booking sheet. Its label is its name:

```html
<button type="button" class="mo-extended-fab mo-extended-fab--small mo-extended-fab--primary-container" command="show-modal" commandfor="g1h2">
  <svg aria-hidden="true">…</svg>
  <span class="mo-extended-fab__label">Book an appointment</span>
</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Use an extended FAB in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the action button and its first action's `name`, `target`, and `icon`. See [Data](data.md)
2. Render an `a` element for an address, or a `button` element for a promotion, as a [button](../button/code.md#markup) does
3. Add `mo-extended-fab`, a size class, and a color class such as `mo-extended-fab--primary-container`
4. Put the label in a `span` with `mo-extended-fab__label`
5. Put the element after the page's content and before the footer

## Use an extended FAB in a theme

A theme changes an extended FAB by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the size you change, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-extended-fab-small-container-height: 64px;
  --mo-comp-extended-fab-small-icon-size: 28px;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/extended-fab/specs) of extended FABs in Material 3

## What's missing

None.

## Open questions

None.
