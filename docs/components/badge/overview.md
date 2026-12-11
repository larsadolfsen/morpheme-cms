# Badge

Badges show notifications, counts, or status information on navigation items and icons.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-badge` |
| Variant classes | Small badge: `mo-is-small`<br>Large badge: `mo-is-large` |
| Tokens | `--mo-comp-badge-*` |

## Example

The HTML of a large badge with a count on a navigation item:

```html
<a class="mo-navigation-rail__item" href="/editor/comments/">
  <span class="mo-icon" aria-hidden="true">chat</span>
  <span class="mo-badge mo-is-large" aria-hidden="true">3</span>
  Comments<span class="mo-visually-hidden">, 3 new</span>
</a>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/badges/overview):

- Place a badge inside the icon's bounding box, at its upper trailing edge.
- Keep a badge to four characters, including a +.
- Keep the default color mapping.

## Variants

| Variant |
| :--- |
| [Small badge](small.md) |
| [Large badge](large.md) |

## Where Morpheme uses it

- **Editor:** Badges show counts and status in the editor's footer links and its service status.

## Markup

A badge is a `span`, hidden from screen readers. The item it sits on says the same in text, so a screen reader reads it after the item's name:

```html
<span class="mo-badge mo-is-small" aria-hidden="true"></span><span class="mo-visually-hidden">, new</span>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A screen reader reads a badge's count or status after the item's name, from text that's visually hidden.
- A badge keeps at least 3:1 contrast with what's around it. If you make a theme, keep the default color roles, error and on-error.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/badges/overview), [Specs](https://m3.material.io/components/badges/specs), [Guidelines](https://m3.material.io/components/badges/guidelines), and [Accessibility](https://m3.material.io/components/badges/accessibility) of badges in Material 3
