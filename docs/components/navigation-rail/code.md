# Navigation rail

The markup, classes, and tokens of a navigation rail

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-rail` |
| Variant classes | Collapsed navigation rail: `mo-is-collapsed`<br>Expanded navigation rail: `mo-is-expanded`<br>Modal, over the page: `mo-is-modal` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-collapsed-*`, `--mo-comp-nav-rail-item-*`, `--mo-comp-nav-rail-expanded-*` |

## Markup

A navigation rail is a `nav` element. Its menu button has `aria-expanded`, and each destination is a link:

```html
<a class="mo-navigation-rail__item" href="/editor/media/"><span class="mo-icon" aria-hidden="true">image</span>Media</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/navigation-rail/specs) of navigation rails in Material 3

## What's missing

- The full markup and tokens of the modal expanded rail, on the [expanded navigation rail](expanded.md) page.

## Open questions

None.
