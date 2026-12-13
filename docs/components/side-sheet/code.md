# Side sheet

The markup, classes, and tokens of a side sheet

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-is-side` |
| Variant classes | Standard side sheet: `mo-is-standard`<br>Modal side sheet: `mo-is-modal` |
| Tokens | `--mo-comp-sheet-side-*` |

## Markup

A standard side sheet is an `aside` element, so it's a `complementary` landmark. A modal side sheet is a `dialog`:

```html
<aside class="mo-sheet mo-is-side mo-is-standard" aria-labelledby="side-heading">…</aside>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/side-sheets/specs) of side sheets in Material 3

## What's missing

None.

## Open questions

None.
