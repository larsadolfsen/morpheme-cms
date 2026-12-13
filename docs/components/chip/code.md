# Chip

The markup, classes, and tokens of a chip

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-chip` |
| Variant classes | Assist chip: `mo-is-assist`<br>Filter chip: none, the default<br>Input chip: `mo-is-input`<br>Suggestion chip: `mo-is-suggestion` |
| Tokens | `--mo-comp-assist-chip-*`, `--mo-comp-filter-chip-*`, `--mo-comp-input-chip-*`, `--mo-comp-suggestion-chip-*` |

## Markup

A chip that opens a page is an `a` element. A chip that does something on the page is a `button`, with `aria-pressed` when it can be chosen. A set of chips has a name:

```html
<div class="mo-chip-set" role="group" aria-label="Filter images">
  <button type="button" class="mo-chip mo-is-filter" aria-pressed="true">Food</button>
  <button type="button" class="mo-chip mo-is-filter" aria-pressed="false">Harbor</button>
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
