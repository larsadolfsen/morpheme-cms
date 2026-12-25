# Badge

The markup, classes, and tokens of a badge, and how to use and extend them in an app or a theme

## Example

The HTML of a large badge with a count on a navigation item:

```html
<a class="mo-nav-rail__item" href="/editor/comments/">
  <svg aria-hidden="true">…</svg>
  <span class="mo-badge mo-badge--large" aria-hidden="true">3</span>
  Comments<span class="mo-visually-hidden">, 3 new</span>
</a>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-badge` |
| Variant classes | Small badge: `mo-badge--small`<br>Large badge: `mo-badge--large` |
| Tokens | `--mo-comp-badge-*` |

## Markup

A badge is a `span`, hidden from screen readers. The item it sits on says the same in text, so a screen reader reads it after the item's name:

```html
<span class="mo-badge mo-badge--small" aria-hidden="true"></span><span class="mo-visually-hidden">, new</span>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a badge in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `span` with `mo-badge` and `mo-badge--small` or `mo-badge--large`, hidden with `aria-hidden="true"`
2. Put the same count or status in text that is visually hidden, after the item's name
3. Place the badge on the item it marks

## Use a badge in a theme

A theme changes a badge by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the badge, from its variant page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-badge-large-color: var(--mo-sys-color-tertiary);
  --mo-comp-badge-large-label-text-color: var(--mo-sys-color-on-tertiary);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/badges/specs) of badges in Material 3

## What's missing

None.

## Open questions

None.
