# Bottom sheet

The markup, classes, and tokens of a bottom sheet

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-is-bottom` |
| Variant classes | Standard bottom sheet: `mo-is-standard`<br>Modal bottom sheet: `mo-is-modal` |
| Tokens | `--mo-comp-sheet-bottom-*` |

## Markup

A modal bottom sheet is a `dialog` element, named by its headline. A standard one is a `region`. The drag handle is a `button`:

```html
<button type="button" class="mo-sheet__drag-handle" aria-label="Resize"></button>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/bottom-sheets/specs) of bottom sheets in Material 3

## What's missing

None.

## Open questions

None.
