# Badge

A badge shows a count or a status on a navigation item or an icon, in one of two variants: small or large.

The HTML of a large badge with a count on a navigation item:

```html
<a class="mo-navigation-rail__item" href="/editor/comments/">
  <span class="mo-icon" aria-hidden="true">chat</span>
  <span class="mo-badge mo-is-large" aria-hidden="true">3</span>
  Comments<span class="mo-visually-hidden">, 3 new</span>
</a>
```

## Variants

| Variant |
| :--- |
| [Small badge](small.md) |
| [Large badge](large.md) |

## Where Morpheme uses it

- In the editor: counts and status in its footer links and its service status
- The site stores nothing for it. It's part of the editor's screens and the theme's parts, not of the content

## Markup

A badge is a `span`, hidden from screen readers. The item it sits on says the same in text, so a screen reader reads it after the item's name:

```html
<span class="mo-badge mo-is-small" aria-hidden="true"></span><span class="mo-visually-hidden">, new</span>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A screen reader reads a badge's count or status after the item's name, from text that's visually hidden
- A badge keeps at least 3:1 contrast with what's around it. A theme keeps the default color roles, error and on-error

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/badges/overview), [Specs](https://m3.material.io/components/badges/specs), [Guidelines](https://m3.material.io/components/badges/guidelines), and [Accessibility](https://m3.material.io/components/badges/accessibility) of badges in Material 3
