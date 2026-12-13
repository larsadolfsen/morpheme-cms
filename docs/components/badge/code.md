# Badge

The markup, classes, and tokens of a badge

## Example

The HTML of a large badge with a count on a navigation item:

```html
<a class="mo-navigation-rail__item" href="/editor/comments/">
  <span class="mo-icon" aria-hidden="true">chat</span>
  <span class="mo-badge mo-is-large" aria-hidden="true">3</span>
  Comments<span class="mo-visually-hidden">, 3 new</span>
</a>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-badge` |
| Variant classes | Small badge: `mo-is-small`<br>Large badge: `mo-is-large` |
| Tokens | `--mo-comp-badge-*` |

## Markup

A badge is a `span`, hidden from screen readers. The item it sits on says the same in text, so a screen reader reads it after the item's name:

```html
<span class="mo-badge mo-is-small" aria-hidden="true"></span><span class="mo-visually-hidden">, new</span>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/badges/specs) of badges in Material 3

## What's missing

None.

## Open questions

None.
