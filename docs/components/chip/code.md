# Chip

The markup, classes, and tokens of a chip

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Assist chip: `mo-assist-chip`<br>Filter chip: `mo-filter-chip`<br>Input chip: `mo-input-chip`<br>Suggestion chip: `mo-suggestion-chip` |
| Variant classes | None |
| Tokens | `--mo-comp-assist-chip-*`, `--mo-comp-filter-chip-*`, `--mo-comp-input-chip-*`, `--mo-comp-suggestion-chip-*` |

## Markup

A chip that opens a page is an `a` element. A chip that does something on the page is a `button`, with `aria-pressed` when it can be chosen. A set of chips has a name:

```html
<div class="mo-chip-set" role="group" aria-label="Filter images">
  <button type="button" class="mo-filter-chip" aria-pressed="true">Food</button>
  <button type="button" class="mo-filter-chip" aria-pressed="false">Harbor</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/chips/specs) of chips in Material 3

## What's missing

None.

## Open questions

None.
